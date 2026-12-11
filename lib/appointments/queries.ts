import type { SupabaseClient } from '@supabase/supabase-js';
import type { AppointmentStatus, AppointmentType } from '@/lib/appointments/schema';

export type AppointmentRow = {
  id: string;
  scheduled_at: string;
  ends_at: string;
  status: AppointmentStatus;
  appointment_type: AppointmentType;
  patient_id: string;
  patient_name: string;
};

// Citas del consultorio con inicio entre from (incl.) y to (excl.), en orden de hora.
export async function listAppointments(supabase: SupabaseClient, orgId: string, fromIso: string, toIso: string) {
  const { data, error } = await supabase
    .from('appointments')
    .select('id, scheduled_at, ends_at, status, appointment_type, patient_id, patients(first_name, last_name)')
    .eq('organization_id', orgId)
    .gte('scheduled_at', fromIso)
    .lt('scheduled_at', toIso)
    .order('scheduled_at');
  if (error) throw error;

  return (data ?? []).map((row): AppointmentRow => {
    const p = Array.isArray(row.patients) ? row.patients[0] : row.patients;
    return {
      id: row.id,
      scheduled_at: row.scheduled_at,
      ends_at: row.ends_at,
      status: row.status as AppointmentStatus,
      appointment_type: row.appointment_type as AppointmentType,
      patient_id: row.patient_id,
      patient_name: p ? `${p.first_name} ${p.last_name}` : 'Paciente',
    };
  });
}

// Lista corta para el selector de paciente en el formulario de cita.
export async function listPatientOptions(supabase: SupabaseClient, orgId: string) {
  const { data, error } = await supabase
    .from('patients')
    .select('id, first_name, last_name')
    .eq('organization_id', orgId)
    .order('last_name')
    .order('first_name')
    .limit(500);
  if (error) throw error;
  return (data ?? []).map((p) => ({ id: p.id, label: `${p.last_name}, ${p.first_name}` }));
}

export async function getAppointment(supabase: SupabaseClient, orgId: string, appointmentId: string) {
  const { data, error } = await supabase
    .from('appointments')
    .select(
      'id, patient_id, scheduled_at, ends_at, estimated_duration_minutes, appointment_type, status, notes, procedure_description, dentist_notes, patients(first_name, last_name)'
    )
    .eq('organization_id', orgId)
    .eq('id', appointmentId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const p = Array.isArray(data.patients) ? data.patients[0] : data.patients;
  return {
    ...data,
    status: data.status as AppointmentStatus,
    appointment_type: data.appointment_type as AppointmentType,
    patient_name: p ? `${p.first_name} ${p.last_name}` : 'Paciente',
  };
}
