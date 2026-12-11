import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getMembership } from '@/lib/patients/access';
import { UUID_RE } from '@/lib/patients/schema';
import { getFinancialReport, monthLabel } from '@/lib/billing/reports';
import { formatUSD } from '@/lib/billing/schema';
import { APPOINTMENT_STATUSES, STATUS_LABELS } from '@/lib/appointments/schema';
import { isValidDate, todayInClinic } from '@/lib/appointments/time';
import { AccessDenied } from '@/components/layout/AccessDenied';
import { BillingNav } from '@/components/billing/BillingNav';
import { PageHeader } from '@/components/layout/PageHeader';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function ReportsPage(props: PageProps<'/dashboard/[orgId]/invoices/reports'>) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando…</p>}>
      <ReportsContent {...props} />
    </Suspense>
  );
}

async function ReportsContent({ params, searchParams }: PageProps<'/dashboard/[orgId]/invoices/reports'>) {
  await connection();
  const { orgId } = await params;
  if (!UUID_RE.test(orgId)) redirect('/dashboard/organizations');

  const supabase = await createClient();
  const membership = await getMembership(supabase, orgId);
  if (!membership?.canViewFinancial) return <AccessDenied title="Reportes no disponibles" description="Los reportes financieros requieren el permiso de finanzas." />;

  const sp = await searchParams;
  const today = todayInClinic();
  const rawFrom = typeof sp.from === 'string' ? sp.from : '';
  const rawTo = typeof sp.to === 'string' ? sp.to : '';
  const from = isValidDate(rawFrom) ? rawFrom : `${today.slice(0, 4)}-01-01`;
  let to = isValidDate(rawTo) ? rawTo : today;
  if (to < from) to = from;

  const report = await getFinancialReport(supabase, orgId, from, to);
  const pendingTotal = report.totals.invoiced - report.totals.collected;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
      <PageHeader title="Finanzas" subtitle="Reportes del periodo" />
      <BillingNav orgId={orgId} active="reports" />

      <form method="get" className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-fg">
          Desde
          <Input type="date" name="from" defaultValue={from} className="w-auto" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-fg">
          Hasta
          <Input type="date" name="to" defaultValue={to} className="w-auto" />
        </label>
        <button type="submit" className={cn(buttonVariants({ variant: 'secondary' }))}>
          Aplicar
        </button>
      </form>

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-fg">Facturado vs. cobrado por mes</h2>
          <p className="text-sm text-muted">Facturado según la fecha de emisión; cobrado según la fecha del pago.</p>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[320px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                  <th scope="col" className="py-2 font-medium">Mes</th>
                  <th scope="col" className="py-2 text-right font-medium">Facturado</th>
                  <th scope="col" className="py-2 text-right font-medium">Cobrado</th>
                </tr>
              </thead>
              <tbody>
                {report.months.map((m) => (
                  <tr key={m.month} className="border-b border-border last:border-0">
                    <td className="py-2 capitalize text-fg">{monthLabel(m.month)}</td>
                    <td className="py-2 text-right tabular-nums text-fg">{formatUSD(m.invoiced)}</td>
                    <td className="py-2 text-right tabular-nums text-fg">{formatUSD(m.collected)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="font-semibold">
                  <th scope="row" className="pt-3 text-left text-fg">Total del periodo</th>
                  <td className="pt-3 text-right tabular-nums text-fg">{formatUSD(report.totals.invoiced)}</td>
                  <td className="pt-3 text-right tabular-nums text-fg">{formatUSD(report.totals.collected)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          <p className="text-sm text-muted">
            Diferencia entre facturado y cobrado en el periodo: <span className="tabular-nums text-fg">{formatUSD(pendingTotal)}</span>
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold text-fg">Citas por estado</h2>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2 text-sm">
              {APPOINTMENT_STATUSES.map((s) => (
                <li key={s} className="flex items-center justify-between">
                  <span className="text-muted">{STATUS_LABELS[s]}</span>
                  <span className="font-medium tabular-nums text-fg">{report.appointmentsByStatus[s]}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold text-fg">Pacientes nuevos</h2>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tabular-nums text-fg">{report.newPatients}</p>
            <p className="mt-1 text-sm text-muted">Registrados en el periodo.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
