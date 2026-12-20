import { parseCsv } from '@/lib/patients/csv';
import { patientSchema, type PatientData } from '@/lib/patients/schema';

export const IMPORT_MAX_BYTES = 1024 * 1024;
export const IMPORT_MAX_ROWS = 500;

// Encabezados de la plantilla. Se comparan sin mayúsculas ni tildes.
const COLUMNS = [
  'nombres',
  'apellidos',
  'tipo_documento',
  'numero_documento',
  'telefono',
  'correo',
  'fecha_nacimiento',
  'ciudad',
  'alergias',
  'notas_medicas',
] as const;
const REQUIRED_COLUMNS = ['nombres', 'apellidos'] as const;

const DOCUMENT_TYPE_ALIASES: Record<string, 'cedula' | 'pasaporte' | 'sin_documento'> = {
  cedula: 'cedula',
  pasaporte: 'pasaporte',
  sin_documento: 'sin_documento',
  'sin documento': 'sin_documento',
  '': 'sin_documento',
};

// 09 seguido de 8 dígitos, o +593 seguido de 9 dígitos.
const PHONE_EC_RE = /^(09\d{8}|\+593\d{9})$/;
const DATE_RE = /^(\d{2})\/(\d{2})\/(\d{4})$/;

export type ImportRow = {
  line: number;
  patient: PatientData;
  duplicate?: 'documento' | 'telefono';
};

export type RowError = { line: number; message: string };

export type ParsedImport = {
  valid: ImportRow[];
  errors: RowError[];
  totalRows: number;
  fileError?: string;
};

export function normalizeHeader(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

// DD/MM/AAAA a AAAA-MM-DD, o null si no es una fecha real del calendario.
export function parseDateDMY(value: string): string | null {
  const match = DATE_RE.exec(value);
  if (!match) return null;
  const [, dd, mm, yyyy] = match;
  const day = Number(dd);
  const month = Number(mm);
  const year = Number(yyyy);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return `${yyyy}-${mm}-${dd}`;
}

export function parsePatientImport(text: string): ParsedImport {
  const empty = { valid: [], errors: [], totalRows: 0 };

  if (new TextEncoder().encode(text).byteLength > IMPORT_MAX_BYTES) {
    return { ...empty, fileError: 'El archivo supera 1 MB' };
  }

  const { rows, error } = parseCsv(text);
  if (error) return { ...empty, fileError: error };
  if (rows.length === 0) return { ...empty, fileError: 'El archivo está vacío' };

  const [header, ...dataRows] = rows;
  const headerNames = header.cells.map(normalizeHeader);
  const missing = REQUIRED_COLUMNS.filter((c) => !headerNames.includes(c));
  if (missing.length > 0) {
    return { ...empty, fileError: `Faltan columnas obligatorias: ${missing.join(', ')}` };
  }

  if (dataRows.length > IMPORT_MAX_ROWS) {
    return { ...empty, totalRows: dataRows.length, fileError: `El archivo supera ${IMPORT_MAX_ROWS} filas` };
  }

  const index = new Map<string, number>();
  for (const column of COLUMNS) {
    const position = headerNames.indexOf(column);
    if (position >= 0) index.set(column, position);
  }

  const valid: ImportRow[] = [];
  const errors: RowError[] = [];
  const seenDocuments = new Map<string, number>();

  for (const row of dataRows) {
    const get = (column: (typeof COLUMNS)[number]) => (row.cells[index.get(column) ?? -1] ?? '').trim();

    const fail = (message: string) => errors.push({ line: row.line, message });

    const dateRaw = get('fecha_nacimiento');
    let dateIso = '';
    if (dateRaw !== '') {
      const parsed = parseDateDMY(dateRaw);
      if (!parsed) {
        fail('Fecha de nacimiento inválida: usa DD/MM/AAAA');
        continue;
      }
      dateIso = parsed;
    }

    const phoneRaw = get('telefono').replace(/[\s-]/g, '');
    if (phoneRaw !== '' && !PHONE_EC_RE.test(phoneRaw)) {
      fail('Teléfono inválido: usa 09 y 8 dígitos, o +593 y 9 dígitos');
      continue;
    }

    const typeRaw = get('tipo_documento')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ');
    const documentType = DOCUMENT_TYPE_ALIASES[typeRaw];
    if (!documentType) {
      fail('Tipo de documento inválido: usa cedula, pasaporte o sin_documento');
      continue;
    }

    const parsed = patientSchema.safeParse({
      first_name: get('nombres'),
      last_name: get('apellidos'),
      document_type: documentType,
      document_number: get('numero_documento'),
      phone: phoneRaw,
      email: get('correo'),
      date_of_birth: dateIso,
      city: get('ciudad'),
      allergies: get('alergias'),
      medical_notes: get('notas_medicas'),
    });

    if (!parsed.success) {
      fail(parsed.error.issues[0]?.message ?? 'Datos inválidos');
      continue;
    }

    const patient = parsed.data;
    if (patient.document_number) {
      const key = `${patient.document_type}:${patient.document_number}`;
      const firstLine = seenDocuments.get(key);
      if (firstLine !== undefined) {
        fail(`Documento repetido en el archivo (también en la línea ${firstLine})`);
        continue;
      }
      seenDocuments.set(key, row.line);
    }

    valid.push({ line: row.line, patient });
  }

  return { valid, errors, totalRows: dataRows.length };
}

export function buildTemplateCsv(): string {
  const header = COLUMNS.join(',');
  const example = [
    'Ana',
    'Torres',
    'cedula',
    '1710034065',
    '0991234567',
    'ana.torres@example.com',
    '15/03/1990',
    'Manta',
    'Penicilina',
    '',
  ].join(',');
  // BOM para que Excel reconozca las tildes.
  return `﻿${header}\r\n${example}\r\n`;
}
