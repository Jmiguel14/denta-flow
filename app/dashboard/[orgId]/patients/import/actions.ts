'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { getMembership } from '@/lib/patients/access';
import { UUID_RE } from '@/lib/patients/schema';
import { IMPORT_MAX_BYTES, parsePatientImport, type ImportRow, type RowError } from '@/lib/patients/import-schema';
import type { SupabaseClient } from '@supabase/supabase-js';
import { isPlanLimitError, planLimitMessage } from '@/lib/plans/limits';

const FORBIDDEN_EDIT = 'No tienes permiso para editar pacientes';

export type PreviewRow = {
  line: number;
  name: string;
  document: string;
  duplicate: 'documento' | 'telefono' | null;
};

export type ImportPreview = {
  totalRows: number;
  validCount: number; // filas que se importarían
  omittedCount: number; // duplicados por documento: no se importan
  phoneWarningCount: number; // teléfono ya registrado: se importan, con aviso
  errors: RowError[];
  rows: PreviewRow[];
};

export type PreviewResult = { ok: true; preview: ImportPreview } | { ok: false; error: string };
export type CommitResult =
  | { ok: true; batchId: string; created: number; skipped: number }
  | { ok: false; error: string };
export type RevertPreview = { ok: true; deletable: number; kept: number } | { ok: false; error: string };
export type RevertResult = { ok: true; deleted: number; kept: number } | { ok: false; error: string };

function documentKey(type: string, number: string | null) {
  return number ? `${type}:${number}` : null;
}

// Marca duplicados contra los pacientes existentes del consultorio.
// Documento repetido: la fila se omite. Teléfono repetido: se importa con aviso.
async function markDuplicates(supabase: SupabaseClient, orgId: string, rows: ImportRow[]): Promise<ImportRow[]> {
  const numbers = rows.map((r) => r.patient.document_number).filter((n): n is string => !!n);
  const phones = rows.map((r) => r.patient.phone).filter((p): p is string => !!p);

  const existingDocs = new Set<string>();
  if (numbers.length > 0) {
    const { data } = await supabase
      .from('patients')
      .select('document_type, document_number')
      .eq('organization_id', orgId)
      .in('document_number', numbers);
    for (const row of data ?? []) {
      const key = documentKey(row.document_type, row.document_number);
      if (key) existingDocs.add(key);
    }
  }

  const existingPhones = new Set<string>();
  if (phones.length > 0) {
    const { data } = await supabase.from('patients').select('phone').eq('organization_id', orgId).in('phone', phones);
    for (const row of data ?? []) if (row.phone) existingPhones.add(row.phone);
  }

  return rows.map((row) => {
    const key = documentKey(row.patient.document_type, row.patient.document_number);
    if (key && existingDocs.has(key)) return { ...row, duplicate: 'documento' };
    if (row.patient.phone && existingPhones.has(row.patient.phone)) return { ...row, duplicate: 'telefono' };
    return row;
  });
}

// Vista previa: valida y compara con la base, pero no guarda nada.
export async function previewPatientImport(orgId: string, csvText: string): Promise<PreviewResult> {
  if (!UUID_RE.test(orgId)) return { ok: false, error: 'Consultorio inválido' };
  if (new TextEncoder().encode(csvText).byteLength > IMPORT_MAX_BYTES) {
    return { ok: false, error: 'El archivo supera 1 MB' };
  }

  const supabase = await createClient();
  const membership = await getMembership(orgId);
  if (!membership?.canEditPatients) return { ok: false, error: FORBIDDEN_EDIT };

  const parsed = parsePatientImport(csvText);
  if (parsed.fileError) return { ok: false, error: parsed.fileError };

  const marked = await markDuplicates(supabase, orgId, parsed.valid);
  const omitted = marked.filter((r) => r.duplicate === 'documento').length;
  const phoneWarnings = marked.filter((r) => r.duplicate === 'telefono').length;

  return {
    ok: true,
    preview: {
      totalRows: parsed.totalRows,
      validCount: marked.length - omitted,
      omittedCount: omitted,
      phoneWarningCount: phoneWarnings,
      errors: parsed.errors,
      rows: marked.map((r) => ({
        line: r.line,
        name: `${r.patient.last_name}, ${r.patient.first_name}`,
        document: r.patient.document_number ?? 'Sin documento',
        duplicate: r.duplicate ?? null,
      })),
    },
  };
}

// Importación: vuelve a validar el CSV (no confía en la vista previa) y guarda solo las filas válidas.
export async function commitPatientImport(orgId: string, fileName: string, csvText: string): Promise<CommitResult> {
  if (!UUID_RE.test(orgId)) return { ok: false, error: 'Consultorio inválido' };
  if (new TextEncoder().encode(csvText).byteLength > IMPORT_MAX_BYTES) {
    return { ok: false, error: 'El archivo supera 1 MB' };
  }

  const supabase = await createClient();
  const membership = await getMembership(orgId);
  if (!membership?.canEditPatients) return { ok: false, error: FORBIDDEN_EDIT };

  const parsed = parsePatientImport(csvText);
  if (parsed.fileError) return { ok: false, error: parsed.fileError };

  const marked = await markDuplicates(supabase, orgId, parsed.valid);
  const toImport = marked.filter((r) => r.duplicate !== 'documento');
  if (toImport.length === 0) return { ok: false, error: 'No hay filas válidas para importar' };

  const payload = toImport.map(({ patient }) => ({
    first_name: patient.first_name,
    last_name: patient.last_name,
    document_type: patient.document_type,
    document_number: patient.document_number,
    phone: patient.phone,
    email: patient.email,
    date_of_birth: patient.date_of_birth,
    city: patient.city,
    allergies: patient.allergies,
    medical_notes: patient.medical_notes,
  }));

  const { data, error } = await supabase.rpc('import_patients', {
    p_org: orgId,
    p_file_name: fileName.trim() || 'importación.csv',
    p_rows: payload,
  });
  if (error) {
    if (isPlanLimitError(error)) return { ok: false, error: planLimitMessage(error.hint) };
    console.error('[patients] import failed', error.code, error.message);
    if (error.code === '23505') {
      return { ok: false, error: 'Algún documento ya fue registrado. Vuelve a subir el archivo para revisarlo.' };
    }
    if (error.code === '42501') return { ok: false, error: FORBIDDEN_EDIT };
    return { ok: false, error: 'No se pudo importar el archivo' };
  }

  const result = data?.[0];
  if (!result) return { ok: false, error: 'No se pudo importar el archivo' };

  revalidatePath(`/dashboard/${orgId}/patients`);
  revalidatePath(`/dashboard/${orgId}/patients/import`);
  return {
    ok: true,
    batchId: result.batch_id,
    created: result.created_count,
    skipped: parsed.errors.length + (marked.length - toImport.length),
  };
}

function mapRevertError(error: { code?: string; message: string }) {
  if (error.code === 'P0002') return 'El lote no existe o ya fue revertido';
  if (error.code === '42501') return FORBIDDEN_EDIT;
  console.error('[patients] revert failed', error.code, error.message);
  return 'No se pudo deshacer el lote';
}

// Cuenta cuántos pacientes se eliminarían, sin cambiar nada.
export async function previewRevertPatientImport(orgId: string, batchId: string): Promise<RevertPreview> {
  if (!UUID_RE.test(orgId) || !UUID_RE.test(batchId)) return { ok: false, error: 'Solicitud inválida' };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('preview_patient_import_revert', { p_batch: batchId });
  if (error) return { ok: false, error: mapRevertError(error) };

  const row = data?.[0];
  return { ok: true, deletable: row?.deletable_count ?? 0, kept: row?.kept_count ?? 0 };
}

// Deshace un lote: elimina solo los pacientes sin cambios ni historial posterior.
export async function revertPatientImport(orgId: string, batchId: string): Promise<RevertResult> {
  if (!UUID_RE.test(orgId) || !UUID_RE.test(batchId)) return { ok: false, error: 'Solicitud inválida' };

  const supabase = await createClient();
  const membership = await getMembership(orgId);
  if (!membership?.canEditPatients) return { ok: false, error: FORBIDDEN_EDIT };

  const { data, error } = await supabase.rpc('revert_patient_import', { p_batch: batchId });
  if (error) return { ok: false, error: mapRevertError(error) };

  const row = data?.[0];
  revalidatePath(`/dashboard/${orgId}/patients`);
  revalidatePath(`/dashboard/${orgId}/patients/import`);
  return { ok: true, deleted: row?.deleted_count ?? 0, kept: row?.kept_count ?? 0 };
}
