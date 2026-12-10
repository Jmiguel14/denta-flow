'use client';

import { useState, useTransition } from 'react';
import { registerSession } from '@/app/dashboard/[orgId]/patients/actions';

export function SessionButton({
  orgId,
  patientId,
  treatmentId,
}: {
  orgId: string;
  patientId: string;
  treatmentId: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await registerSession(orgId, patientId, treatmentId);
            setError(result.ok ? null : result.error);
          })
        }
        className="rounded border border-zinc-300 px-3 py-1 text-sm disabled:opacity-50"
      >
        {pending ? 'Registrando…' : '+1 sesión'}
      </button>
      {error && <span className="text-xs text-red-600" role="alert">{error}</span>}
    </div>
  );
}
