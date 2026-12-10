'use client';

import { useState, useTransition } from 'react';
import { addHistoryNote } from '@/app/dashboard/[orgId]/patients/actions';

export function NoteForm({ orgId, patientId }: { orgId: string; patientId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(formData: FormData) {
    const description = String(formData.get('description') ?? '');
    startTransition(async () => {
      const result = await addHistoryNote(orgId, patientId, { description });
      if (result.ok) {
        setError(null);
        // El formulario se limpia por el reset del formulario nativo al enviar.
        (document.getElementById('note-form') as HTMLFormElement | null)?.reset();
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <form id="note-form" action={onSubmit} className="flex flex-col gap-2">
      <textarea
        name="description"
        rows={2}
        placeholder="Escribe una nota para el historial"
        className="rounded border border-zinc-300 px-3 py-2"
      />
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded bg-zinc-900 px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? 'Guardando…' : 'Agregar nota'}
      </button>
    </form>
  );
}
