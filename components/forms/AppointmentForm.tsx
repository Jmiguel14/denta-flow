'use client';

import { useActionState } from 'react';
import {
  createAppointment,
  updateAppointment,
  type AppointmentFormState,
} from '@/app/dashboard/[orgId]/appointments/actions';
import { DURATIONS, TYPE_LABELS, APPOINTMENT_TYPES } from '@/lib/appointments/schema';
import { SubmitButton } from '@/components/ui/submit-button';
import { Field } from '@/components/ui/field';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Toast } from '@/components/ui/toast';

type Props = {
  orgId: string;
  appointmentId?: string;
  patients: { id: string; label: string }[];
  defaults?: {
    patient_id: string;
    date: string;
    time: string;
    estimated_duration_minutes: number;
    appointment_type: string;
    notes: string;
  };
};

const initialState: AppointmentFormState = {};

export function AppointmentForm({ orgId, appointmentId, patients, defaults }: Props) {
  const action = appointmentId
    ? updateAppointment.bind(null, orgId, appointmentId)
    : createAppointment.bind(null, orgId);
  const [state, formAction] = useActionState(action, initialState);
  const d = defaults ?? {
    patient_id: '',
    date: '',
    time: '09:00',
    estimated_duration_minutes: 30,
    appointment_type: 'consultation',
    notes: '',
  };

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2" noValidate>
      <Field label="Paciente" htmlFor="patient_id" required className="sm:col-span-2">
        <Select id="patient_id" name="patient_id" defaultValue={d.patient_id} required>
          <option value="" disabled>Selecciona un paciente</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </Select>
      </Field>
      <Field label="Fecha" htmlFor="date" required>
        <Input id="date" name="date" type="date" defaultValue={d.date} required />
      </Field>
      <Field label="Hora" htmlFor="time" required>
        <Input id="time" name="time" type="time" defaultValue={d.time} required />
      </Field>
      <Field label="Duración" htmlFor="estimated_duration_minutes" required>
        <Select id="estimated_duration_minutes" name="estimated_duration_minutes" defaultValue={String(d.estimated_duration_minutes)}>
          {DURATIONS.map((m) => (
            <option key={m} value={m}>{m} min</option>
          ))}
        </Select>
      </Field>
      <Field label="Tipo" htmlFor="appointment_type" required>
        <Select id="appointment_type" name="appointment_type" defaultValue={d.appointment_type}>
          {APPOINTMENT_TYPES.map((t) => (
            <option key={t} value={t}>{TYPE_LABELS[t]}</option>
          ))}
        </Select>
      </Field>
      <Field label="Notas" htmlFor="notes" className="sm:col-span-2">
        <Textarea id="notes" name="notes" rows={3} defaultValue={d.notes} />
      </Field>

      {state.error && <Toast tone="error" className="sm:col-span-2">{state.error}</Toast>}

      <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row sm:justify-end">
        <SubmitButton pendingLabel="Guardando…" className="w-full sm:w-auto">
          {appointmentId ? 'Guardar cambios' : 'Agendar cita'}
        </SubmitButton>
      </div>
    </form>
  );
}
