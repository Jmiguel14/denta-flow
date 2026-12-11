'use client';

import { useRef, useState, useTransition } from 'react';
import { addHistoryNote } from '@/app/dashboard/[orgId]/patients/actions';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/input';
import { Toast } from '@/components/ui/toast';

export function NoteForm({ orgId, patientId }: { orgId: string; patientId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function onSubmit(formData: FormData) {
    const description = String(formData.get('description') ?? '');
    setNotice(null);
    startTransition(async () => {
      const result = await addHistoryNote(orgId, patientId, { description });
      if (result.ok) {
        setError(null);
        setNotice('Nota agregada');
        formRef.current?.reset();
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <form ref={formRef} action={onSubmit} className="flex flex-col gap-3">
      <label htmlFor="note" className="text-sm font-medium text-fg">Nueva nota</label>
      <Textarea id="note" name="description" rows={2} placeholder="Escribe una nota para el historial" />
      {error && <Toast tone="error">{error}</Toast>}
      {notice && !error && <Toast tone="success">{notice}</Toast>}
      <Button type="submit" disabled={pending} aria-busy={pending} className="w-full sm:w-fit">
        {pending ? 'Guardando…' : 'Agregar nota'}
      </Button>
    </form>
  );
}
