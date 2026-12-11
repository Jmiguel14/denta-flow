'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createTreatment, updateTreatment } from '@/app/dashboard/[orgId]/patients/actions';
import { treatmentSchema, type TreatmentData, type TreatmentInput } from '@/lib/patients/schema';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Toast } from '@/components/ui/toast';

type Props = {
  orgId: string;
  patientId: string;
  treatmentId?: string;
  defaultValues?: TreatmentInput;
};

const STATUS_LABELS: Record<TreatmentInput['status'], string> = {
  planned: 'Planeado',
  in_progress: 'En progreso',
  completed: 'Completado',
  cancelled: 'Cancelado',
};

export function TreatmentForm({ orgId, patientId, treatmentId, defaultValues }: Props) {
  const router = useRouter();
  const [notice, setNotice] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TreatmentInput, unknown, TreatmentData>({
    resolver: zodResolver(treatmentSchema),
    defaultValues: defaultValues ?? {
      diagnosis: '',
      treatment_plan: '',
      estimated_sessions: '1',
      status: 'planned',
    },
  });

  // Se envían los valores crudos: el servidor vuelve a validarlos y transformarlos.
  async function onSubmit() {
    setNotice(null);
    const values = getValues();
    const result = treatmentId
      ? await updateTreatment(orgId, patientId, treatmentId, values)
      : await createTreatment(orgId, patientId, values);

    if (!result.ok) {
      setError('root', { message: result.error });
      return;
    }
    setNotice(treatmentId ? 'Tratamiento guardado' : 'Tratamiento creado');
    if (!treatmentId) reset();
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
      <Field label="Diagnóstico" htmlFor={`dx-${treatmentId ?? 'new'}`} required className="sm:col-span-2" error={errors.diagnosis?.message}>
        <Input id={`dx-${treatmentId ?? 'new'}`} aria-invalid={!!errors.diagnosis} {...register('diagnosis')} />
      </Field>
      <Field label="Plan de tratamiento" htmlFor={`plan-${treatmentId ?? 'new'}`} required className="sm:col-span-2" error={errors.treatment_plan?.message}>
        <Textarea id={`plan-${treatmentId ?? 'new'}`} rows={3} aria-invalid={!!errors.treatment_plan} {...register('treatment_plan')} />
      </Field>
      <Field label="Sesiones estimadas" htmlFor={`ses-${treatmentId ?? 'new'}`} required error={errors.estimated_sessions?.message}>
        <Input id={`ses-${treatmentId ?? 'new'}`} inputMode="numeric" aria-invalid={!!errors.estimated_sessions} {...register('estimated_sessions')} />
      </Field>
      <Field label="Estado" htmlFor={`st-${treatmentId ?? 'new'}`}>
        <Select id={`st-${treatmentId ?? 'new'}`} {...register('status')}>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </Select>
      </Field>

      {errors.root && <Toast tone="error" className="sm:col-span-2">{errors.root.message}</Toast>}
      {notice && <Toast tone="success" className="sm:col-span-2">{notice}</Toast>}

      <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row sm:justify-end">
        <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className="w-full sm:w-auto">
          {isSubmitting ? 'Guardando…' : treatmentId ? 'Guardar tratamiento' : 'Crear tratamiento'}
        </Button>
      </div>
    </form>
  );
}
