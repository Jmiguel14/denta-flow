'use client';

import { useState, useTransition } from 'react';
import { Plus } from 'lucide-react';
import { registerSession } from '@/app/dashboard/[orgId]/patients/actions';
import { Button } from '@/components/ui/button';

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
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-col items-start gap-1">
      <Button
        type="button"
        variant="secondary"
        disabled={pending}
        aria-busy={pending}
        onClick={() =>
          startTransition(async () => {
            setNotice(null);
            const result = await registerSession(orgId, patientId, treatmentId);
            setError(result.ok ? null : result.error);
            if (result.ok) setNotice('Sesión registrada');
          })
        }
      >
        <Plus className="h-4 w-4" aria-hidden />
        {pending ? 'Registrando…' : 'Sesión realizada'}
      </Button>
      {error && <span className="text-xs text-danger" role="alert">{error}</span>}
      {notice && !error && <span className="text-xs text-ok" role="status">{notice}</span>}
    </div>
  );
}
