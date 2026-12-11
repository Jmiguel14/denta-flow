'use client';

import { useActionState } from 'react';
import { createService, updateService, type BillingFormState } from '@/app/dashboard/[orgId]/invoices/actions';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { SubmitButton } from '@/components/ui/submit-button';
import { Toast } from '@/components/ui/toast';

type Props = {
  orgId: string;
  service?: {
    id: string;
    name: string;
    default_price: number;
    estimated_duration_minutes: number;
    category: string | null;
    description: string | null;
  };
};

const initialState: BillingFormState = {};

export function ServiceForm({ orgId, service }: Props) {
  const action = service ? updateService.bind(null, orgId, service.id) : createService.bind(null, orgId);
  const [state, formAction] = useActionState(action, initialState);
  const suffix = service?.id ?? 'new';

  return (
    <form key={suffix} action={formAction} className="grid gap-4 sm:grid-cols-2" noValidate>
      <Field label="Nombre" htmlFor={`name-${suffix}`} required className="sm:col-span-2">
        <Input id={`name-${suffix}`} name="name" defaultValue={service?.name ?? ''} maxLength={120} />
      </Field>
      <Field label="Precio (USD)" htmlFor={`price-${suffix}`} required>
        <Input id={`price-${suffix}`} name="default_price" type="number" min={0} step="0.01" inputMode="decimal" defaultValue={service?.default_price.toFixed(2) ?? ''} />
      </Field>
      <Field label="Duración (minutos)" htmlFor={`duration-${suffix}`} required>
        <Input id={`duration-${suffix}`} name="estimated_duration_minutes" type="number" min={5} max={480} step={5} inputMode="numeric" defaultValue={service?.estimated_duration_minutes ?? 30} />
      </Field>
      <Field label="Categoría" htmlFor={`category-${suffix}`}>
        <Input id={`category-${suffix}`} name="category" defaultValue={service?.category ?? ''} maxLength={100} placeholder="Preventiva, ortodoncia…" />
      </Field>
      <Field label="Descripción" htmlFor={`description-${suffix}`} className="sm:col-span-2">
        <Textarea id={`description-${suffix}`} name="description" rows={2} defaultValue={service?.description ?? ''} />
      </Field>

      {state.error && <Toast tone="error" className="sm:col-span-2">{state.error}</Toast>}
      {state.notice && !state.error && <Toast tone="success" className="sm:col-span-2">{state.notice}</Toast>}

      <div className="sm:col-span-2 sm:flex sm:justify-end">
        <SubmitButton pendingLabel="Guardando…" className="w-full sm:w-auto">
          {service ? 'Guardar cambios' : 'Crear servicio'}
        </SubmitButton>
      </div>
    </form>
  );
}
