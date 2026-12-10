'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createPatient, updatePatient } from '@/app/dashboard/[orgId]/patients/actions';
import { patientSchema, type PatientData, type PatientInput } from '@/lib/patients/schema';

type Props = {
  orgId: string;
  patientId?: string;
  defaultValues?: PatientInput;
};

const EMPTY: PatientInput = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  date_of_birth: '',
  gender: '',
  address: '',
  city: '',
  country: '',
  insurance_provider: '',
  insurance_id: '',
  allergies: '',
  medical_notes: '',
};

const inputClass = 'rounded border border-zinc-300 px-3 py-2 w-full';

export function PatientForm({ orgId, patientId, defaultValues }: Props) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PatientInput, unknown, PatientData>({
    resolver: zodResolver(patientSchema),
    defaultValues: defaultValues ?? EMPTY,
  });

  // Se envían los valores crudos: el servidor vuelve a validarlos y transformarlos.
  async function onSubmit() {
    const values = getValues();
    const result = patientId
      ? await updatePatient(orgId, patientId, values)
      : await createPatient(orgId, values);

    if (!result.ok) {
      setError('root', { message: result.error });
      return;
    }
    router.push(`/dashboard/${orgId}/patients/${result.id}`);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
      <Field label="Nombre *" error={errors.first_name?.message}>
        <input className={inputClass} {...register('first_name')} />
      </Field>
      <Field label="Apellido *" error={errors.last_name?.message}>
        <input className={inputClass} {...register('last_name')} />
      </Field>
      <Field label="Teléfono" error={errors.phone?.message}>
        <input className={inputClass} type="tel" {...register('phone')} />
      </Field>
      <Field label="Email" error={errors.email?.message}>
        <input className={inputClass} type="email" {...register('email')} />
      </Field>
      <Field label="Fecha de nacimiento" error={errors.date_of_birth?.message}>
        <input className={inputClass} type="date" {...register('date_of_birth')} />
      </Field>
      <Field label="Género" error={errors.gender?.message}>
        <select className={inputClass} {...register('gender')}>
          <option value="">Sin especificar</option>
          <option value="F">Femenino</option>
          <option value="M">Masculino</option>
          <option value="Other">Otro</option>
        </select>
      </Field>
      <Field label="Dirección" error={errors.address?.message} className="sm:col-span-2">
        <input className={inputClass} {...register('address')} />
      </Field>
      <Field label="Ciudad" error={errors.city?.message}>
        <input className={inputClass} {...register('city')} />
      </Field>
      <Field label="País" error={errors.country?.message}>
        <input className={inputClass} {...register('country')} />
      </Field>
      <Field label="Aseguradora" error={errors.insurance_provider?.message}>
        <input className={inputClass} {...register('insurance_provider')} />
      </Field>
      <Field label="Nº de póliza" error={errors.insurance_id?.message}>
        <input className={inputClass} {...register('insurance_id')} />
      </Field>
      <Field label="Alergias" error={errors.allergies?.message} className="sm:col-span-2">
        <textarea rows={2} className={inputClass} {...register('allergies')} />
      </Field>
      <Field label="Notas médicas" error={errors.medical_notes?.message} className="sm:col-span-2">
        <textarea rows={3} className={inputClass} {...register('medical_notes')} />
      </Field>

      {errors.root && (
        <p className="text-sm text-red-600 sm:col-span-2" role="alert">{errors.root.message}</p>
      )}

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-zinc-900 px-4 py-2 text-white disabled:opacity-50"
        >
          {isSubmitting ? 'Guardando…' : patientId ? 'Guardar cambios' : 'Crear paciente'}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  className,
  children,
}: {
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`flex flex-col gap-1 text-sm font-medium ${className ?? ''}`}>
      {label}
      {children}
      {error && <span className="font-normal text-red-600">{error}</span>}
    </label>
  );
}
