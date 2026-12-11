import { LockKeyhole } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/layout/PageHeader';

// Respuesta para quien no tiene el permiso de finanzas. Se muestra en la página, no como 403 HTTP.
export function AccessDenied({ title = 'No tienes acceso a finanzas', description = 'Pide a quien administra el equipo que active el permiso de finanzas en tu cuenta.' }: { title?: string; description?: string }) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader title="Finanzas" />
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-2 text-muted">
            <LockKeyhole className="h-6 w-6" aria-hidden />
          </span>
          <h2 className="text-base font-semibold text-fg">{title}</h2>
          <p className="max-w-sm text-sm text-muted">{description}</p>
        </CardContent>
      </Card>
    </div>
  );
}
