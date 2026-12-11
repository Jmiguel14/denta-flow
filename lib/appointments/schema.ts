import { z } from 'zod';
import { UUID_RE } from '@/lib/patients/schema';
import { DATE_RE, TIME_RE } from '@/lib/appointments/time';

export const APPOINTMENT_STATUSES = ['scheduled', 'confirmed', 'completed', 'cancelled', 'no_show'] as const;
export const APPOINTMENT_TYPES = ['consultation', 'treatment', 'control', 'emergency', 'followup'] as const;
export const DURATIONS = [15, 30, 45, 60, 90, 120] as const;

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];
export type AppointmentType = (typeof APPOINTMENT_TYPES)[number];

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  scheduled: 'Programada',
  confirmed: 'Confirmada',
  completed: 'Completada',
  cancelled: 'Cancelada',
  no_show: 'No asistió',
};

export const TYPE_LABELS: Record<AppointmentType, string> = {
  consultation: 'Consulta',
  treatment: 'Tratamiento',
  control: 'Control',
  emergency: 'Urgencia',
  followup: 'Seguimiento',
};

const optionalText = (max: number) =>
  z.string().trim().max(max, `Máximo ${max} caracteres`).optional().transform((v) => v || null);

export const appointmentSchema = z.object({
  patient_id: z.string().regex(UUID_RE, 'Elige un paciente para agendar la cita'),
  date: z.string().regex(DATE_RE, 'Elige una fecha para la cita'),
  time: z.string().regex(TIME_RE, 'Elige una hora para la cita'),
  estimated_duration_minutes: z.coerce
    .number()
    .refine((v) => (DURATIONS as readonly number[]).includes(v), 'Elige una duración de la lista'),
  appointment_type: z.enum(APPOINTMENT_TYPES, { message: 'Elige un tipo de cita' }),
  notes: optionalText(1000),
});

export const appointmentRecordSchema = z.object({
  status: z.enum(APPOINTMENT_STATUSES, { message: 'Estado no válido' }),
  procedure_description: optionalText(2000),
  dentist_notes: optionalText(2000),
});

export type AppointmentInput = z.infer<typeof appointmentSchema>;
export type AppointmentRecordInput = z.infer<typeof appointmentRecordSchema>;
