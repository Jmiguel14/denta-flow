import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getMembership } from '@/lib/patients/access';
import { UUID_RE } from '@/lib/patients/schema';
import { getInvoice } from '@/lib/billing/queries';
import { INVOICE_STATUS_LABELS, PAYMENT_METHOD_LABELS, formatUSD, type InvoiceStatus } from '@/lib/billing/schema';
import { CLINIC_TZ, formatDayLabel, localDateKey } from '@/lib/appointments/time';
import { AccessDenied } from '@/components/layout/AccessDenied';
import { PageHeader } from '@/components/layout/PageHeader';
import { PaymentForm } from '@/components/forms/PaymentForm';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

const STATUS_TONE: Record<InvoiceStatus, 'brand' | 'ok' | 'warn'> = {
  pending: 'warn',
  partial: 'brand',
  paid: 'ok',
};

export default function InvoiceDetailPage(props: PageProps<'/dashboard/[orgId]/invoices/[invoiceId]'>) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando…</p>}>
      <InvoiceDetailContent {...props} />
    </Suspense>
  );
}

async function InvoiceDetailContent({ params }: PageProps<'/dashboard/[orgId]/invoices/[invoiceId]'>) {
  await connection();
  const { orgId, invoiceId } = await params;
  if (!UUID_RE.test(orgId)) redirect('/dashboard/organizations');
  if (!UUID_RE.test(invoiceId)) notFound();

  const supabase = await createClient();
  const membership = await getMembership(supabase, orgId);
  if (!membership?.canViewFinancial) return <AccessDenied />;

  const invoice = await getInvoice(supabase, orgId, invoiceId);
  if (!invoice) notFound();

  const base = `/dashboard/${orgId}/invoices`;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader
        title={invoice.invoice_number}
        subtitle={`${invoice.patient_name} · ${formatDayLabel(localDateKey(new Date(invoice.invoice_date), CLINIC_TZ))}`}
        actions={<Badge tone={STATUS_TONE[invoice.payment_status]}>{INVOICE_STATUS_LABELS[invoice.payment_status]}</Badge>}
      />

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-fg">Servicios</h2>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[320px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                  <th scope="col" className="py-2 font-medium">Servicio</th>
                  <th scope="col" className="py-2 text-right font-medium">Cant.</th>
                  <th scope="col" className="py-2 text-right font-medium">Precio</th>
                  <th scope="col" className="py-2 text-right font-medium">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {invoice.lines.map((line, i) => (
                  <tr key={i} className="border-b border-border last:border-0">
                    <td className="py-2 text-fg">{line.service}</td>
                    <td className="py-2 text-right tabular-nums text-fg">{line.qty}</td>
                    <td className="py-2 text-right tabular-nums text-fg">{formatUSD(line.unit_price)}</td>
                    <td className="py-2 text-right tabular-nums text-fg">{formatUSD(line.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <dl className="ml-auto grid w-full max-w-xs grid-cols-2 gap-y-1.5 text-sm">
            <dt className="text-muted">Subtotal</dt>
            <dd className="text-right tabular-nums text-fg">{formatUSD(invoice.subtotal)}</dd>
            <dt className="text-muted">Descuento</dt>
            <dd className="text-right tabular-nums text-fg">−{formatUSD(invoice.discount)}</dd>
            <dt className="font-semibold text-fg">Total</dt>
            <dd className="text-right font-semibold tabular-nums text-fg">{formatUSD(invoice.total)}</dd>
            <dt className="text-muted">Pagado</dt>
            <dd className="text-right tabular-nums text-fg">{formatUSD(invoice.amount_paid)}</dd>
            <dt className="text-muted">Saldo</dt>
            <dd className="text-right tabular-nums text-fg">{formatUSD(invoice.amount_pending)}</dd>
          </dl>

          {invoice.notes && <p className="whitespace-pre-line border-t border-border pt-4 text-sm text-muted">{invoice.notes}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-fg">Pagos</h2>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {invoice.payments.length === 0 ? (
            <p className="text-sm text-muted">Todavía no hay pagos registrados.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {invoice.payments.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                  <span className="text-fg">
                    {formatDayLabel(localDateKey(new Date(p.payment_date), CLINIC_TZ))} · {PAYMENT_METHOD_LABELS[p.payment_method]}
                    {p.reference && <span className="text-muted"> · {p.reference}</span>}
                  </span>
                  <span className="font-medium tabular-nums text-fg">{formatUSD(p.amount)}</span>
                </li>
              ))}
            </ul>
          )}

          {invoice.amount_pending > 0 ? (
            <div className="border-t border-border pt-5">
              <h3 className="mb-4 text-sm font-semibold text-fg">Registrar pago</h3>
              <PaymentForm orgId={orgId} invoiceId={invoiceId} pending={invoice.amount_pending} />
            </div>
          ) : (
            <p className="border-t border-border pt-4 text-sm text-ok">Factura pagada por completo.</p>
          )}
        </CardContent>
      </Card>

      <Link href={base} className="text-sm font-medium text-brand underline-offset-4 hover:underline">
        ← Volver a finanzas
      </Link>
    </div>
  );
}
