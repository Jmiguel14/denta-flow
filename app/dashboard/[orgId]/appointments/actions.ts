'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getMembership } from '@/lib/patients/access';
import { UUID_RE } from '@/lib/patients/schema';
import {
  appointmentRecordSchema,
  appointmentSchema,
} from '@/lib/appointments/schema';
import { CLINIC_TZ, zonedToInstant } from '@/lib/appointments/time';

export type AppointmentFormState = { error?: string; notice?: string };

function firstIssue(error: { issues: { message: string }[] }) {
  return error.issues[0]?.message ?? 'Datos inválidos';
}

// La restricción de exclusión de la BD (23P01) es la fuente de verdad para solapamientos.
function saveError(error: { code?: string; message: string }) {
  if (error.code === '23P01') return 'Ya hay una cita que se cruza con ese horario';
  console.error('[appointments] write failed', error.code, error.message);
  return 'No se pudo guardar la cita';
}

// Un campo ausente (por ejemplo, un select sin opción elegida) llega como null:
// se convierte en cadena vacía para que la validación muestre el mensaje en español.
function parseInput(formData: FormData) {
  const text = (key: string) => formData.get(key)?.toString() ?? '';
  return appointmentSchema.safeParse({
    patient_id: text('patient_id'),
    date: text('date'),
    time: text('time'),
    estimated_duration_minutes: text('estimated_duration_minutes'),
    appointment_type: text('appointment_type'),
    notes: text('notes'),
  });
}

export async function createAppointment(
  orgId: string,
  _prev: AppointmentFormState,
  formData: FormData
): Promise<AppointmentFormState> {
  if (!UUID_RE.test(orgId)) return { error: 'Consultorio inválido' };
  const parsed = parseInput(formData);
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const input = parsed.data;

  const supabase = await createClient();
  const membership = await getMembership(supabase, orgId);
  if (!membership) return { error: 'No perteneces a este consultorio' };

  const { data, error } = await supabase
    .from('appointments')
    .insert({
      organization_id: orgId,
      patient_id: input.patient_id,
      scheduled_at: zonedToInstant(input.date, input.time, CLINIC_TZ).toISOString(),
      estimated_duration_minutes: input.estimated_duration_minutes,
      appointment_type: input.appointment_type,
      notes: input.notes,
    })
    .select('id')
    .single();
  if (error) return { error: saveError(error) };

  revalidatePath(`/dashboard/${orgId}/appointments`);
  redirect(`/dashboard/${orgId}/appointments/${data.id}`);
}

export async function updateAppointment(
  orgId: string,
  appointmentId: string,
  _prev: AppointmentFormState,
  formData: FormData
): Promise<AppointmentFormState> {
  if (!UUID_RE.test(orgId) || !UUID_RE.test(appointmentId)) return { error: 'Solicitud inválida' };
  const parsed = parseInput(formData);
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const input = parsed.data;

  const supabase = await createClient();
  const membership = await getMembership(supabase, orgId);
  if (!membership) return { error: 'No perteneces a este consultorio' };

  const { data, error } = await supabase
    .from('appointments')
    .update({
      patient_id: input.patient_id,
      scheduled_at: zonedToInstant(input.date, input.time, CLINIC_TZ).toISOString(),
      estimated_duration_minutes: input.estimated_duration_minutes,
      appointment_type: input.appointment_type,
      notes: input.notes,
    })
    .eq('organization_id', orgId)
    .eq('id', appointmentId)
    .select('id')
    .maybeSingle();
  if (error) return { error: saveError(error) };
  if (!data) return { error: 'No se encontró la cita o no tienes permiso para editarla' };

  revalidatePath(`/dashboard/${orgId}/appointments`);
  redirect(`/dashboard/${orgId}/appointments/${appointmentId}`);
}

// Cambia el estado y registra procedimiento y notas. El botón pulsado envía el nuevo estado.
export async function saveAppointmentRecord(
  orgId: string,
  appointmentId: string,
  _prev: AppointmentFormState,
  formData: FormData
): Promise<AppointmentFormState> {
  if (!UUID_RE.test(orgId) || !UUID_RE.test(appointmentId)) return { error: 'Solicitud inválida' };
  const parsed = appointmentRecordSchema.safeParse({
    status: formData.get('status'),
    procedure_description: formData.get('procedure_description') ?? undefined,
    dentist_notes: formData.get('dentist_notes') ?? undefined,
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const supabase = await createClient();
  const membership = await getMembership(supabase, orgId);
  if (!membership) return { error: 'No perteneces a este consultorio' };

  const { data, error } = await supabase
    .from('appointments')
    .update(parsed.data)
    .eq('organization_id', orgId)
    .eq('id', appointmentId)
    .select('id')
    .maybeSingle();
  if (error) return { error: saveError(error) };
  if (!data) return { error: 'No se encontró la cita o no tienes permiso para editarla' };

  revalidatePath(`/dashboard/${orgId}/appointments`);
  revalidatePath(`/dashboard/${orgId}/appointments/${appointmentId}`);
  return { notice: 'Registro guardado' };
}
