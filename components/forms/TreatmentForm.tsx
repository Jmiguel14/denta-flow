'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createTreatment, updateTreatment } from '@/app/dashboard/[orgId]/patients/actions';
import { treatmentSchema, type TreatmentData, type TreatmentInput } from '@/lib/patients/schema';

type Props = {
  orgId: string;
  patientId: string;
  treatmentId?: string;
  defaultValues?: TreatmentInput;
  onDone?: () => void;
};

const inputClass = 'rounded border border-zinc-300 px-3 py-2 w-full';

const STATUS_LABELS: Record<TreatmentInput['status'], string> = {
  planned: 'Planeado',
  in_progress: 'En progreso',
  completed: 'Completado',
  cancelled: 'Cancelado',
};

export function TreatmentForm({ orgId, patientId, treatmentId, defaultValues, onDone }: Props) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    getValues,
    setError,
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
    const values = getValues();
    const result = treatmentId
      ? await updateTreatment(orgId, patientId, treatmentId, values)
      : await createTreatment(orgId, patientId, values);

    if (!result.ok) {
      setError('root', { message: result.error });
      return;
    }
    onDone?.();
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3 sm:grid-cols-2" noValidate>
      <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
        Diagnóstico *
        <input className={inputClass} {...register('diagnosis')} />
        {errors.diagnosis && <span className="font-normal text-red-600">{errors.diagnosis.message}</span>}
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
        Plan de tratamiento *
        <textarea rows={3} className={inputClass} {...register('treatment_plan')} />
        {errors.treatment_plan && (
          <span className="font-normal text-red-600">{errors.treatment_plan.message}</span>
        )}
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Sesiones estimadas *
        <input className={inputClass} inputMode="numeric" {...register('estimated_sessions')} />
        {errors.estimated_sessions && (
          <span className="font-normal text-red-600">{errors.estimated_sessions.message}</span>
        )}
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Estado
        <select className={inputClass} {...register('status')}>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>

      {errors.root && <p className="text-sm text-red-600 sm:col-span-2" role="alert">{errors.root.message}</p>}

      <div className="flex gap-2 sm:col-span-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-zinc-900 px-4 py-2 text-white disabled:opacity-50"
        >
          {isSubmitting ? 'Guardando…' : treatmentId ? 'Guardar tratamiento' : 'Crear tratamiento'}
        </button>
        {onDone && (
          <button type="button" onClick={onDone} className="rounded border border-zinc-300 px-4 py-2">
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
