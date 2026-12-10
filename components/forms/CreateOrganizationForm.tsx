'use client';

import { useActionState } from 'react';
import { createOrganization, type CreateOrganizationState } from '@/app/dashboard/actions';

const initialState: CreateOrganizationState = {};

export function CreateOrganizationForm() {
  const [state, formAction, pending] = useActionState(createOrganization, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <label htmlFor="org-name" className="text-sm font-medium">Nombre del consultorio</label>
      <input
        id="org-name"
        name="name"
        type="text"
        required
        minLength={2}
        className="rounded border border-zinc-300 px-3 py-2"
      />
      {state.error && <p className="text-sm text-red-600" role="alert">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-zinc-900 px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? 'Creando…' : 'Crear consultorio'}
      </button>
    </form>
  );
}
