'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { getMembership } from '@/lib/patients/access';
import {
  UUID_RE,
  noteSchema,
  patientSchema,
  treatmentSchema,
  type PatientInput,
  type TreatmentInput,
} from '@/lib/patients/schema';
import { isPlanLimitError, planLimitMessage } from '@/lib/plans/limits';

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

const FORBIDDEN_EDIT = 'No tienes permiso para editar pacientes';

function firstIssue(error: { issues: { message: string }[] }) {
  return error.issues[0]?.message ?? 'Datos inválidos';
}

export async function createPatient(orgId: string, input: PatientInput): Promise<ActionResult> {
  if (!UUID_RE.test(orgId)) return { ok: false, error: 'Consultorio inválido' };
  const parsed = patientSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  const supabase = await createClient();
  const membership = await getMembership(orgId);
  if (!membership) return { ok: false, error: 'No perteneces a este consultorio' };

  const { data, error } = await supabase
    .from('patients')
    .insert({ ...parsed.data, organization_id: orgId })
    .select('id')
    .single();
  if (error) {
    if (isPlanLimitError(error)) return { ok: false, error: planLimitMessage(error.hint) };
    console.error('[patients] insert failed', error.message);
    return { ok: false, error: 'No se pudo guardar el paciente' };
  }

  revalidatePath(`/dashboard/${orgId}/patients`);
  return { ok: true, id: data.id };
}

export async function updatePatient(orgId: string, patientId: string, input: PatientInput): Promise<ActionResult> {
  if (!UUID_RE.test(orgId) || !UUID_RE.test(patientId)) return { ok: false, error: 'Solicitud inválida' };
  const parsed = patientSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  const supabase = await createClient();
  const membership = await getMembership(orgId);
  if (!membership?.canEditPatients) return { ok: false, error: FORBIDDEN_EDIT };

  // RLS filtra la actualización: si no hay fila devuelta, no se permitió o no existe.
  const { data, error } = await supabase
    .from('patients')
    .update(parsed.data)
    .eq('id', patientId)
    .eq('organization_id', orgId)
    .select('id')
    .maybeSingle();
  if (error) {
    console.error('[patients] update failed', error.message);
    return { ok: false, error: 'No se pudo guardar los cambios' };
  }
  if (!data) return { ok: false, error: FORBIDDEN_EDIT };

  revalidatePath(`/dashboard/${orgId}/patients`);
  revalidatePath(`/dashboard/${orgId}/patients/${patientId}`);
  return { ok: true, id: patientId };
}

export async function addHistoryNote(orgId: string, patientId: string, input: { description: string }): Promise<ActionResult> {
  if (!UUID_RE.test(orgId) || !UUID_RE.test(patientId)) return { ok: false, error: 'Solicitud inválida' };
  const parsed = noteSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  const supabase = await createClient();
  const membership = await getMembership(orgId);
  if (!membership) return { ok: false, error: 'No perteneces a este consultorio' };

  const { error } = await supabase.from('patient_history').insert({
    patient_id: patientId,
    event_type: 'note',
    description: parsed.data.description,
    created_by: membership.userId,
  });
  if (error) {
    console.error('[patients] history insert failed', error.message);
    return { ok: false, error: 'No se pudo guardar la nota' };
  }

  revalidatePath(`/dashboard/${orgId}/patients/${patientId}`);
  return { ok: true };
}

export async function createTreatment(orgId: string, patientId: string, input: TreatmentInput): Promise<ActionResult> {
  if (!UUID_RE.test(orgId) || !UUID_RE.test(patientId)) return { ok: false, error: 'Solicitud inválida' };
  const parsed = treatmentSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  const supabase = await createClient();
  const membership = await getMembership(orgId);
  if (!membership?.canEditPatients) return { ok: false, error: FORBIDDEN_EDIT };

  const { data, error } = await supabase
    .from('treatments')
    .insert({ ...parsed.data, organization_id: orgId, patient_id: patientId })
    .select('id')
    .single();
  if (error) {
    console.error('[patients] treatment insert failed', error.message);
    return { ok: false, error: 'No se pudo guardar el tratamiento' };
  }

  // Registro en el historial del paciente: inicio del tratamiento.
  await supabase.from('patient_history').insert({
    patient_id: patientId,
    event_type: 'treatment_start',
    description: parsed.data.diagnosis,
    created_by: membership.userId,
  });

  revalidatePath(`/dashboard/${orgId}/patients/${patientId}`);
  return { ok: true, id: data.id };
}

export async function updateTreatment(
  orgId: string,
  patientId: string,
  treatmentId: string,
  input: TreatmentInput
): Promise<ActionResult> {
  if (![orgId, patientId, treatmentId].every((id) => UUID_RE.test(id))) {
    return { ok: false, error: 'Solicitud inválida' };
  }
  const parsed = treatmentSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  const supabase = await createClient();
  const membership = await getMembership(orgId);
  if (!membership?.canEditPatients) return { ok: false, error: FORBIDDEN_EDIT };

  const { data, error } = await supabase
    .from('treatments')
    .update(parsed.data)
    .eq('id', treatmentId)
    .eq('patient_id', patientId)
    .eq('organization_id', orgId)
    .select('id')
    .maybeSingle();
  if (error) {
    console.error('[patients] treatment update failed', error.message);
    return { ok: false, error: 'No se pudo actualizar el tratamiento' };
  }
  if (!data) return { ok: false, error: FORBIDDEN_EDIT };

  revalidatePath(`/dashboard/${orgId}/patients/${patientId}`);
  return { ok: true, id: treatmentId };
}

// Suma una sesión completada. Si el tratamiento estaba planeado, pasa a en progreso.
export async function registerSession(orgId: string, patientId: string, treatmentId: string): Promise<ActionResult> {
  if (![orgId, patientId, treatmentId].every((id) => UUID_RE.test(id))) {
    return { ok: false, error: 'Solicitud inválida' };
  }

  const supabase = await createClient();
  const membership = await getMembership(orgId);
  if (!membership?.canEditPatients) return { ok: false, error: FORBIDDEN_EDIT };

  const { data: current } = await supabase
    .from('treatments')
    .select('sessions_completed, status')
    .eq('id', treatmentId)
    .eq('patient_id', patientId)
    .eq('organization_id', orgId)
    .maybeSingle();
  if (!current) return { ok: false, error: 'Tratamiento no encontrado' };
  if (current.status === 'completed' || current.status === 'cancelled') {
    return { ok: false, error: 'El tratamiento ya está cerrado' };
  }

  const { data, error } = await supabase
    .from('treatments')
    .update({
      sessions_completed: current.sessions_completed + 1,
      status: current.status === 'planned' ? 'in_progress' : current.status,
    })
    .eq('id', treatmentId)
    .eq('organization_id', orgId)
    .select('id')
    .maybeSingle();
  if (error || !data) return { ok: false, error: 'No se pudo registrar la sesión' };

  revalidatePath(`/dashboard/${orgId}/patients/${patientId}`);
  return { ok: true, id: treatmentId };
}
