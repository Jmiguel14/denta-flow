import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { UserRound } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getMembership } from '@/lib/patients/access';
import { UUID_RE } from '@/lib/patients/schema';
import { PatientImportForm } from '@/components/forms/PatientImportForm';
import { RevertBatchButton } from '@/components/forms/RevertBatchButton';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';

export default function ImportPatientsPage(props: PageProps<'/dashboard/[orgId]/patients/import'>) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando…</p>}>
      <ImportPatientsContent {...props} />
    </Suspense>
  );
}

const dateFormatter = new Intl.DateTimeFormat('es-EC', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'America/Guayaquil',
});

async function ImportPatientsContent({ params }: PageProps<'/dashboard/[orgId]/patients/import'>) {
  await connection();
  const { orgId } = await params;
  if (!UUID_RE.test(orgId)) redirect('/dashboard/organizations');

  const supabase = await createClient();
  const membership = await getMembership(orgId);
  if (!membership) redirect('/dashboard/organizations');

  if (!membership.canEditPatients) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
        <EmptyState
          icon={<UserRound className="h-6 w-6" aria-hidden />}
          title="Sin permiso para importar"
          description="Pide a un administrador que te permita editar pacientes en este consultorio."
        />
      </div>
    );
  }

  const { data: batches } = await supabase
    .from('patient_import_batches')
    .select('id, file_name, rows_created, status, created_at, reverted_at')
    .eq('organization_id', orgId)
    .order('created_at', { ascending: false })
    .limit(20);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-8 sm:px-6">
      <PageHeader
        title="Importar pacientes"
        subtitle="Carga pacientes desde un archivo CSV. Revisa la vista previa antes de confirmar."
      />

      <PatientImportForm orgId={orgId} />

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-fg">Importaciones recientes</h2>
        {!batches || batches.length === 0 ? (
          <p className="text-sm text-muted">Todavía no has importado pacientes.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {batches.map((b) => (
              <li
                key={b.id}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-surface px-4 py-3 shadow-soft sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-fg">{b.file_name}</p>
                  <p className="text-sm text-muted">
                    {dateFormatter.format(new Date(b.created_at))} · {b.rows_created}{' '}
                    {b.rows_created === 1 ? 'paciente' : 'pacientes'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {b.status === 'reverted' ? (
                    <Badge tone="neutral">Revertida</Badge>
                  ) : (
                    <RevertBatchButton orgId={orgId} batchId={b.id} />
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
