import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { PatientForm } from '@/components/forms/PatientForm';
import { PageHeader } from '@/components/layout/PageHeader';
import { UUID_RE } from '@/lib/patients/schema';

export default function NewPatientPage(props: PageProps<'/dashboard/[orgId]/patients/new'>) {
  return (
    <Suspense fallback={<p className="p-6">Cargando…</p>}>
      <NewPatientContent {...props} />
    </Suspense>
  );
}

async function NewPatientContent({ params }: PageProps<'/dashboard/[orgId]/patients/new'>) {
  await connection();
  const { orgId } = await params;
  if (!UUID_RE.test(orgId)) redirect('/dashboard/organizations');

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader title="Nuevo paciente" subtitle="Completa los datos básicos. Podrás agregar tratamientos después." />
      <PatientForm orgId={orgId} />
    </div>
  );
}
