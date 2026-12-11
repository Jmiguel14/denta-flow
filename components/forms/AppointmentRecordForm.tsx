'use client';

import { useActionState } from 'react';
import { saveAppointmentRecord, type AppointmentFormState } from '@/app/dashboard/[orgId]/appointments/actions';
import { STATUS_LABELS, type AppointmentStatus } from '@/lib/appointments/schema';
import { Field } from '@/components/ui/field';
import { Textarea } from '@/components/ui/input';
import { SubmitButton } from '@/components/ui/submit-button';
import { Toast } from '@/components/ui/toast';

type Props = {
  orgId: string;
  appointmentId: string;
  currentStatus: AppointmentStatus;
  procedure: string;
  dentistNotes: string;
};

const initialState: AppointmentFormState = {};

// Cada botón envía su estado en el campo "status"; "Guardar" conserva el actual.
export function AppointmentRecordForm({ orgId, appointmentId, currentStatus, procedure, dentistNotes }: Props) {
  const action = saveAppointmentRecord.bind(null, orgId, appointmentId);
  const [state, formAction] = useActionState(action, initialState);

  const quick: AppointmentStatus[] = ['completed', 'no_show', 'cancelled'];

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Field label="Procedimiento realizado" htmlFor="procedure_description">
        <Textarea id="procedure_description" name="procedure_description" rows={3} defaultValue={procedure} />
      </Field>
      <Field label="Notas del odontólogo" htmlFor="dentist_notes">
        <Textarea id="dentist_notes" name="dentist_notes" rows={3} defaultValue={dentistNotes} />
      </Field>

      {state.error && <Toast tone="error">{state.error}</Toast>}
      {state.notice && !state.error && <Toast tone="success">{state.notice}</Toast>}

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <SubmitButton name="status" value={currentStatus} className="w-full sm:w-auto">
          Guardar registro
        </SubmitButton>
        {quick
          .filter((s) => s !== currentStatus)
          .map((s) => (
            <SubmitButton
              key={s}
              name="status"
              value={s}
              variant="secondary"
              className="w-full sm:w-auto"
            >
              {s === 'completed' ? 'Marcar completada' : s === 'no_show' ? 'No asistió' : 'Cancelar cita'}
            </SubmitButton>
          ))}
      </div>
      <p className="text-xs text-muted">Estado actual: {STATUS_LABELS[currentStatus]}</p>
    </form>
  );
}
