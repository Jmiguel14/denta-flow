'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  previewRevertPatientImport,
  revertPatientImport,
  type RevertPreview,
} from '@/app/dashboard/[orgId]/patients/import/actions';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Toast } from '@/components/ui/toast';

type Props = { orgId: string; batchId: string };

export function RevertBatchButton({ orgId, batchId }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<RevertPreview | null>(null);
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) return;
    setPreview(null);
    setMessage(null);
    startTransition(async () => {
      setPreview(await previewRevertPatientImport(orgId, batchId));
    });
  }

  function confirmRevert() {
    setMessage(null);
    startTransition(async () => {
      const result = await revertPatientImport(orgId, batchId);
      if (!result.ok) {
        setMessage({ tone: 'error', text: result.error });
        return;
      }
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <Button variant="danger" size="md" type="button" onClick={() => handleOpenChange(true)}>
        Deshacer
      </Button>
      <DialogContent title="Deshacer importación" description="Esta acción no se puede revertir desde la app.">
        {pending && !preview && <p className="text-sm text-muted">Calculando…</p>}

        {preview && !preview.ok && <Toast tone="error">{preview.error}</Toast>}

        {preview && preview.ok && (
          <div className="flex flex-col gap-3 text-sm text-fg">
            <p>
              Se eliminarán <strong>{preview.deletable}</strong>{' '}
              {preview.deletable === 1 ? 'paciente' : 'pacientes'} de este lote.
            </p>
            {preview.kept > 0 && (
              <p className="text-muted">
                {preview.kept} {preview.kept === 1 ? 'paciente se conservará' : 'pacientes se conservarán'} porque tienen
                citas, facturas, tratamientos, notas o cambios posteriores a la importación.
              </p>
            )}
          </div>
        )}

        {message && <div className="mt-4"><Toast tone={message.tone === 'error' ? 'error' : 'success'}>{message.text}</Toast></div>}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" type="button" onClick={() => setOpen(false)} disabled={pending}>
            Cancelar
          </Button>
          <Button
            variant="danger"
            type="button"
            onClick={confirmRevert}
            disabled={pending || !preview || !preview.ok}
          >
            {pending ? 'Deshaciendo…' : 'Sí, deshacer'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
