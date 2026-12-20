'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createPatient, updatePatient } from '@/app/dashboard/[orgId]/patients/actions';
import { patientSchema, type PatientData, type PatientInput } from '@/lib/patients/schema';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Toast } from '@/components/ui/toast';

type Props = {
  orgId: string;
  patientId?: string;
  defaultValues?: PatientInput;
  onCancelHref?: string;
};

const EMPTY: PatientInput = {
  first_name: '',
  last_name: '',
  document_type: 'sin_documento',
  document_number: '',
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

// Secciones agrupadas: en móvil se apilan y en escritorio ocupan dos columnas.
export function PatientForm({ orgId, patientId, defaultValues, onCancelHref }: Props) {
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
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-8" noValidate>
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-1 text-sm font-semibold text-fg sm:col-span-2">Datos personales</legend>
        <Field label="Nombre" htmlFor="first_name" required error={errors.first_name?.message}>
          <Input id="first_name" autoComplete="given-name" aria-invalid={!!errors.first_name} {...register('first_name')} />
        </Field>
        <Field label="Apellido" htmlFor="last_name" required error={errors.last_name?.message}>
          <Input id="last_name" autoComplete="family-name" aria-invalid={!!errors.last_name} {...register('last_name')} />
        </Field>
        <Field label="Fecha de nacimiento" htmlFor="date_of_birth" error={errors.date_of_birth?.message}>
          <Input id="date_of_birth" type="date" {...register('date_of_birth')} />
        </Field>
        <Field label="Género" htmlFor="gender" error={errors.gender?.message}>
          <Select id="gender" {...register('gender')}>
            <option value="">Sin especificar</option>
            <option value="F">Femenino</option>
            <option value="M">Masculino</option>
            <option value="Other">Otro</option>
          </Select>
        </Field>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-1 text-sm font-semibold text-fg sm:col-span-2">Documento de identidad</legend>
        <Field label="Tipo de documento" htmlFor="document_type" error={errors.document_type?.message}>
          <Select id="document_type" {...register('document_type')}>
            <option value="cedula">Cédula</option>
            <option value="pasaporte">Pasaporte</option>
            <option value="sin_documento">Sin documento</option>
          </Select>
        </Field>
        <Field label="Número de documento" htmlFor="document_number" error={errors.document_number?.message}>
          <Input id="document_number" inputMode="text" autoComplete="off" aria-invalid={!!errors.document_number} {...register('document_number')} />
        </Field>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-1 text-sm font-semibold text-fg sm:col-span-2">Contacto</legend>
        <Field label="Teléfono" htmlFor="phone" error={errors.phone?.message}>
          <Input id="phone" type="tel" autoComplete="tel" inputMode="tel" {...register('phone')} />
        </Field>
        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" inputMode="email" aria-invalid={!!errors.email} {...register('email')} />
        </Field>
        <Field label="Dirección" htmlFor="address" className="sm:col-span-2" error={errors.address?.message}>
          <Input id="address" autoComplete="street-address" {...register('address')} />
        </Field>
        <Field label="Ciudad" htmlFor="city" error={errors.city?.message}>
          <Input id="city" autoComplete="address-level2" {...register('city')} />
        </Field>
        <Field label="País" htmlFor="country" error={errors.country?.message}>
          <Input id="country" autoComplete="country-name" {...register('country')} />
        </Field>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-1 text-sm font-semibold text-fg sm:col-span-2">Seguro y salud</legend>
        <Field label="Aseguradora" htmlFor="insurance_provider" error={errors.insurance_provider?.message}>
          <Input id="insurance_provider" {...register('insurance_provider')} />
        </Field>
        <Field label="Nº de póliza" htmlFor="insurance_id" error={errors.insurance_id?.message}>
          <Input id="insurance_id" {...register('insurance_id')} />
        </Field>
        <Field label="Alergias" htmlFor="allergies" className="sm:col-span-2" error={errors.allergies?.message}>
          <Textarea id="allergies" rows={2} {...register('allergies')} />
        </Field>
        <Field label="Notas médicas" htmlFor="medical_notes" className="sm:col-span-2" error={errors.medical_notes?.message}>
          <Textarea id="medical_notes" rows={3} {...register('medical_notes')} />
        </Field>
      </fieldset>

      {errors.root && <Toast tone="error">{errors.root.message}</Toast>}

      <div className="sticky bottom-0 -mx-4 flex flex-col-reverse gap-2 border-t border-border bg-surface/95 px-4 py-4 backdrop-blur sm:mx-0 sm:flex-row sm:justify-end sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-0"
        style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 0px))' }}>
        {onCancelHref && (
          <Button variant="secondary" type="button" onClick={() => router.push(onCancelHref)} className="w-full sm:w-auto">
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
          {isSubmitting ? 'Guardando…' : patientId ? 'Guardar cambios' : 'Crear paciente'}
        </Button>
      </div>
    </form>
  );
}
