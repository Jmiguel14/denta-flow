import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getMembership } from '@/lib/patients/access';
import { UUID_RE } from '@/lib/patients/schema';
import { listPatientOptions } from '@/lib/appointments/queries';
import { listServices } from '@/lib/billing/queries';
import { AccessDenied } from '@/components/layout/AccessDenied';
import { PageHeader } from '@/components/layout/PageHeader';
import { InvoiceForm } from '@/components/forms/InvoiceForm';
import { Card, CardContent } from '@/components/ui/card';

export default function NewInvoicePage(props: PageProps<'/dashboard/[orgId]/invoices/new'>) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando…</p>}>
      <NewInvoiceContent {...props} />
    </Suspense>
  );
}

async function NewInvoiceContent({ params, searchParams }: PageProps<'/dashboard/[orgId]/invoices/new'>) {
  await connection();
  const { orgId } = await params;
  if (!UUID_RE.test(orgId)) redirect('/dashboard/organizations');

  const supabase = await createClient();
  const membership = await getMembership(supabase, orgId);
  if (!membership?.canViewFinancial) return <AccessDenied />;

  const sp = await searchParams;
  const patientParam = typeof sp.patient === 'string' && UUID_RE.test(sp.patient) ? sp.patient : '';

  const [patients, services] = await Promise.all([
    listPatientOptions(supabase, orgId),
    listServices(supabase, orgId, true),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader
        title="Nueva factura"
        subtitle="Agrega los servicios. El subtotal, el descuento y el total se calculan solos."
      />
      <Card>
        <CardContent>
          <InvoiceForm
            orgId={orgId}
            patients={patients}
            services={services.map((s) => ({ name: s.name, default_price: s.default_price }))}
            defaultPatientId={patientParam}
          />
        </CardContent>
      </Card>
    </div>
  );
}
