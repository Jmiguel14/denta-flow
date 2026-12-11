'use client';

import { useActionState } from 'react';
import { createOrganization, type CreateOrganizationState } from '@/app/dashboard/actions';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Toast } from '@/components/ui/toast';

const initialState: CreateOrganizationState = {};

export function CreateOrganizationForm() {
  const [state, formAction, pending] = useActionState(createOrganization, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Field label="Nombre del consultorio" htmlFor="org-name" required>
        <Input id="org-name" name="name" type="text" required minLength={2} placeholder="Ej. Clínica Dental Centro" />
      </Field>
      {state.error && <Toast tone="error">{state.error}</Toast>}
      <Button type="submit" disabled={pending} className="w-full sm:w-fit">
        {pending ? 'Creando…' : 'Crear consultorio'}
      </Button>
    </form>
  );
}
