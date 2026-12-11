import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { Plus, Receipt } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getMembership } from '@/lib/patients/access';
import { UUID_RE } from '@/lib/patients/schema';
import { listInvoices } from '@/lib/billing/queries';
import { INVOICE_STATUS_LABELS, formatUSD, type InvoiceStatus } from '@/lib/billing/schema';
import { CLINIC_TZ, formatDayLabel, localDateKey } from '@/lib/appointments/time';
import { AccessDenied } from '@/components/layout/AccessDenied';
import { BillingNav } from '@/components/billing/BillingNav';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils';

const STATUS_TONE: Record<InvoiceStatus, 'brand' | 'ok' | 'warn'> = {
  pending: 'warn',
  partial: 'brand',
  paid: 'ok',
};

export default function InvoicesPage(props: PageProps<'/dashboard/[orgId]/invoices'>) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando…</p>}>
      <InvoicesContent {...props} />
    </Suspense>
  );
}

async function InvoicesContent({ params }: PageProps<'/dashboard/[orgId]/invoices'>) {
  await connection();
  const { orgId } = await params;
  if (!UUID_RE.test(orgId)) redirect('/dashboard/organizations');

  const supabase = await createClient();
  const membership = await getMembership(supabase, orgId);
  if (!membership?.canViewFinancial) return <AccessDenied />;

  const rows = await listInvoices(supabase, orgId);
  const base = `/dashboard/${orgId}/invoices`;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
      <PageHeader
        title="Finanzas"
        subtitle="Facturas y cobros del consultorio"
        actions={
          <Link href={`${base}/new`} className={cn(buttonVariants({ variant: 'primary' }), 'hidden md:inline-flex')}>
            <Plus className="h-4 w-4" aria-hidden />
            Nueva factura
          </Link>
        }
      />

      <BillingNav orgId={orgId} active="invoices" />

      {rows.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-6 w-6" aria-hidden />}
          title="Aún no hay facturas"
          description="Crea la primera factura con los servicios del paciente."
          action={
            <Link href={`${base}/new`} className={cn(buttonVariants({ variant: 'primary' }))}>
              <Plus className="h-4 w-4" aria-hidden />
              Nueva factura
            </Link>
          }
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((r) => (
            <li key={r.id}>
              <Link
                href={`${base}/${r.id}`}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-border bg-surface px-4 py-3 shadow-soft transition-[border-color,box-shadow] duration-150 hover:border-brand hover:shadow-elevated"
              >
                <span className="font-medium tabular-nums text-fg">{r.invoice_number}</span>
                <span className="min-w-0 flex-1 truncate text-sm text-fg">{r.patient_name}</span>
                <span className="text-xs text-muted">{formatDayLabel(localDateKey(new Date(r.invoice_date), CLINIC_TZ))}</span>
                <span className="text-sm font-medium tabular-nums text-fg">{formatUSD(r.total)}</span>
                <Badge tone={STATUS_TONE[r.payment_status]}>{INVOICE_STATUS_LABELS[r.payment_status]}</Badge>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
