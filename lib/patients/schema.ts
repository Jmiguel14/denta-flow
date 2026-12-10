import { z } from 'zod';

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Campo opcional: '' o ausente se guarda como null.
const optionalText = (max: number) =>
  z.string().trim().max(max, `Máximo ${max} caracteres`).optional().transform((v) => v || null);

export const patientSchema = z.object({
  first_name: z.string().trim().min(1, 'El nombre es obligatorio').max(100, 'Máximo 100 caracteres'),
  last_name: z.string().trim().min(1, 'El apellido es obligatorio').max(100, 'Máximo 100 caracteres'),
  email: z
    .string()
    .trim()
    .max(255)
    .optional()
    .transform((v) => v || null)
    .pipe(z.email('Email inválido').nullable()),
  phone: optionalText(20),
  date_of_birth: z
    .string()
    .optional()
    .transform((v) => v || null)
    .pipe(z.iso.date('Fecha inválida').nullable()),
  gender: z
    .string()
    .optional()
    .transform((v) => v || null)
    .pipe(z.enum(['M', 'F', 'Other']).nullable()),
  address: optionalText(500),
  city: optionalText(100),
  country: optionalText(100),
  insurance_provider: optionalText(255),
  insurance_id: optionalText(100),
  allergies: optionalText(2000),
  medical_notes: optionalText(4000),
});

export type PatientInput = z.input<typeof patientSchema>;
export type PatientData = z.output<typeof patientSchema>;

export const noteSchema = z.object({
  description: z.string().trim().min(1, 'Escribe una nota').max(2000, 'Máximo 2000 caracteres'),
});

export const TREATMENT_STATUSES = ['planned', 'in_progress', 'completed', 'cancelled'] as const;

export const treatmentSchema = z.object({
  diagnosis: z.string().trim().min(1, 'El diagnóstico es obligatorio').max(500),
  treatment_plan: z.string().trim().min(1, 'El plan es obligatorio').max(4000),
  estimated_sessions: z
    .string()
    .trim()
    .regex(/^\d+$/, 'Indica un número de sesiones')
    .transform(Number)
    .pipe(z.number().int().min(1, 'Debe ser al menos 1')),
  status: z.enum(TREATMENT_STATUSES),
});

export type TreatmentInput = z.input<typeof treatmentSchema>;
export type TreatmentData = z.output<typeof treatmentSchema>;
