import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getMembership } from '@/lib/patients/access';
import { UUID_RE } from '@/lib/patients/schema';
import { listServices } from '@/lib/billing/queries';
import { formatUSD } from '@/lib/billing/schema';
import { setServiceActive } from '@/app/dashboard/[orgId]/invoices/actions';
import { AccessDenied } from '@/components/layout/AccessDenied';
import { BillingNav } from '@/components/billing/BillingNav';
import { PageHeader } from '@/components/layout/PageHeader';
import { ServiceForm } from '@/components/forms/ServiceForm';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { SubmitButton } from '@/components/ui/submit-button';

export default function ServicesPage(props: PageProps<'/dashboard/[orgId]/invoices/services'>) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando…</p>}>
      <ServicesContent {...props} />
    </Suspense>
  );
}

async function ServicesContent({ params }: PageProps<'/dashboard/[orgId]/invoices/services'>) {
  await connection();
  const { orgId } = await params;
  if (!UUID_RE.test(orgId)) redirect('/dashboard/organizations');

  const supabase = await createClient();
  const membership = await getMembership(supabase, orgId);
  if (!membership?.canViewFinancial) return <AccessDenied />;

  const canManage = membership.canManageUsers;
  const services = await listServices(supabase, orgId);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
      <PageHeader title="Finanzas" subtitle="Catálogo de servicios y precios" />
      <BillingNav orgId={orgId} active="services" />

      {canManage ? (
        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold text-fg">Nuevo servicio</h2>
          </CardHeader>
          <CardContent>
            <ServiceForm orgId={orgId} />
          </CardContent>
        </Card>
      ) : (
        <p className="text-sm text-muted">Solo quien administra el equipo puede cambiar el catálogo. Aquí puedes consultarlo.</p>
      )}

      {services.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
          Todavía no hay servicios en el catálogo.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {services.map((s) => (
            <li key={s.id} className="flex flex-col gap-3 rounded-xl border border-border bg-surface px-4 py-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="font-medium text-fg">{s.name}</span>
                <span className="text-sm tabular-nums text-fg">{formatUSD(s.default_price)}</span>
                <span className="text-sm text-muted">{s.estimated_duration_minutes} min</span>
                {s.category && <span className="text-sm text-muted">{s.category}</span>}
                <Badge tone={s.is_active ? 'ok' : 'neutral'} className="ml-auto">
                  {s.is_active ? 'Activo' : 'Inactivo'}
                </Badge>
              </div>

              {canManage && (
                <div className="flex flex-col gap-3 border-t border-border pt-3 sm:flex-row sm:items-start sm:justify-between">
                  <details className="w-full sm:max-w-xl">
                    <summary className="cursor-pointer text-sm font-medium text-brand">Editar</summary>
                    <div className="mt-4">
                      <ServiceForm orgId={orgId} service={s} />
                    </div>
                  </details>
                  <form action={setServiceActive.bind(null, orgId, s.id, !s.is_active)}>
                    <SubmitButton variant="secondary" pendingLabel="Actualizando…" className="w-full sm:w-auto">
                      {s.is_active ? 'Desactivar' : 'Activar'}
                    </SubmitButton>
                  </form>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
