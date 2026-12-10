import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { PatientForm } from '@/components/forms/PatientForm';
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
    <main className="mx-auto w-full max-w-3xl p-6">
      <h1 className="mb-4 text-xl font-semibold">Nuevo paciente</h1>
      <PatientForm orgId={orgId} />
    </main>
  );
}
