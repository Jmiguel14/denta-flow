import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { ChevronRight, Plus, Upload, UserRound } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { PAGE_SIZE, listPatients } from '@/lib/patients/queries';
import { getMembership } from '@/lib/patients/access';
import { UUID_RE } from '@/lib/patients/schema';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { PatientSearch } from '@/components/patients/PatientSearch';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils';
import { getPlanUsage, isPatientLimitReached } from '@/lib/plans/usage';
import { PlanUsageNotice } from '@/components/plans/PlanUsageNotice';

export default function PatientsPage(props: PageProps<'/dashboard/[orgId]/patients'>) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando…</p>}>
      <PatientsContent {...props} />
    </Suspense>
  );
}

function initials(first: string, last: string) {
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

async function PatientsContent({ params, searchParams }: PageProps<'/dashboard/[orgId]/patients'>) {
  await connection();
  const { orgId } = await params;
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 100) : '';
  const parsedPage = Number(typeof sp.page === 'string' ? sp.page : '1');
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  if (!UUID_RE.test(orgId)) redirect('/dashboard/organizations');

  const supabase = await createClient();
  const membership = await getMembership(orgId);
  const usage = await getPlanUsage(orgId);
  const atLimit = isPatientLimitReached(usage);
  const { patients, total } = await listPatients(supabase, orgId, q, page);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const qParam = q ? `&q=${encodeURIComponent(q)}` : '';
  const newHref = `/dashboard/${orgId}/patients/new`;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
      <PageHeader
        title="Pacientes"
        subtitle={
          q
            ? `${total} ${total === 1 ? 'resultado' : 'resultados'} para “${q}”`
            : `${total} ${total === 1 ? 'paciente' : 'pacientes'} en el consultorio`
        }
        actions={
          <div className="flex items-center gap-2">
            {membership?.canEditPatients &&
              (atLimit ? (
                <span aria-disabled="true" className={cn(buttonVariants({ variant: 'secondary' }), 'pointer-events-none opacity-50')}>
                  <Upload className="h-4 w-4" aria-hidden />
                  Importar
                </span>
              ) : (
                <Link href={`/dashboard/${orgId}/patients/import`} className={buttonVariants({ variant: 'secondary' })}>
                  <Upload className="h-4 w-4" aria-hidden />
                  Importar
                </Link>
              ))}
            {atLimit ? (
              <span aria-disabled="true" className={cn(buttonVariants({ variant: 'primary' }), 'pointer-events-none hidden opacity-50 md:inline-flex')}>
                <Plus className="h-4 w-4" aria-hidden />
                Nuevo paciente
              </span>
            ) : (
              <Link href={newHref} className={cn(buttonVariants({ variant: 'primary' }), 'hidden md:inline-flex')}>
                <Plus className="h-4 w-4" aria-hidden />
                Nuevo paciente
              </Link>
            )}
          </div>
        }
      />

      {usage && <PlanUsageNotice usage={usage} orgName={membership?.organizationName ?? ''} kind="patients" />}

      <PatientSearch defaultValue={q} />

      {patients.length === 0 ? (
        <EmptyState
          icon={<UserRound className="h-6 w-6" aria-hidden />}
          title={q ? 'Sin coincidencias' : 'Aún no hay pacientes'}
          description={q ? 'Prueba con otro nombre o teléfono.' : 'Registra al primer paciente para empezar a llevar su historial.'}
          action={
            !q && (
              <Link href={newHref} className={buttonVariants({ variant: 'primary' })}>
                <Plus className="h-4 w-4" aria-hidden />
                Nuevo paciente
              </Link>
            )
          }
        />
      ) : (
        <>
          {/* Móvil: tarjetas tocables */}
          <ul className="flex flex-col gap-2 md:hidden">
            {patients.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/dashboard/${orgId}/patients/${p.id}`}
                  className="flex min-h-16 items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 shadow-soft transition-[border-color,transform] duration-150 active:scale-[0.99] active:border-brand"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand">
                    {initials(p.first_name, p.last_name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-fg">{p.last_name}, {p.first_name}</p>
                    <p className="truncate text-sm text-muted">{p.phone ?? 'Sin teléfono'}</p>
                  </div>
                  {Number(p.total_debt) > 0 && <Badge tone="warn">Saldo {Number(p.total_debt).toFixed(2)}</Badge>}
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>

          {/* Escritorio: tabla */}
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface shadow-soft md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-2 text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Paciente</th>
                  <th scope="col" className="px-4 py-3 font-medium">Teléfono</th>
                  <th scope="col" className="px-4 py-3 font-medium">Última visita</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Saldo</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((p) => (
                  <tr key={p.id} className="border-t border-border transition-colors hover:bg-surface-2">
                    <td className="px-4 py-3">
                      <Link href={`/dashboard/${orgId}/patients/${p.id}`} className="flex items-center gap-3 font-medium text-fg hover:text-brand">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand">
                          {initials(p.first_name, p.last_name)}
                        </span>
                        {p.last_name}, {p.first_name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted">{p.phone ?? '—'}</td>
                    <td className="px-4 py-3 text-muted">{p.last_visit ?? '—'}</td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums">{Number(p.total_debt).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {pages > 1 && (
        <nav className="flex items-center justify-between gap-3 text-sm" aria-label="Paginación">
          {page > 1 ? (
            <Link href={`?page=${page - 1}${qParam}`} className={buttonVariants({ variant: 'secondary' })}>Anterior</Link>
          ) : <span />}
          <span className="text-muted">Página {page} de {pages}</span>
          {page < pages ? (
            <Link href={`?page=${page + 1}${qParam}`} className={buttonVariants({ variant: 'secondary' })}>Siguiente</Link>
          ) : <span />}
        </nav>
      )}

      {/* Acción principal en móvil: fija sobre la barra inferior. */}
      <Link
        href={newHref}
        aria-label="Nuevo paciente"
        className="fixed bottom-24 right-4 z-20 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand text-brand-fg shadow-elevated transition-transform duration-150 active:scale-95 md:hidden"
      >
        <Plus className="h-6 w-6" aria-hidden />
      </Link>
    </div>
  );
}
