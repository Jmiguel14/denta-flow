import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getMembership } from '@/lib/patients/access';
import { PatientForm } from '@/components/forms/PatientForm';
import { PageHeader } from '@/components/layout/PageHeader';
import { EmptyState } from '@/components/ui/empty-state';
import { UUID_RE, type PatientInput } from '@/lib/patients/schema';

export default function EditPatientPage(props: PageProps<'/dashboard/[orgId]/patients/[patientId]/edit'>) {
  return (
    <Suspense fallback={<p className="p-6">Cargando…</p>}>
      <EditPatientContent {...props} />
    </Suspense>
  );
}

async function EditPatientContent({ params }: PageProps<'/dashboard/[orgId]/patients/[patientId]/edit'>) {
  await connection();
  const { orgId, patientId } = await params;
  if (!UUID_RE.test(orgId) || !UUID_RE.test(patientId)) redirect('/dashboard/organizations');

  const supabase = await createClient();
  const membership = await getMembership(orgId);
  if (!membership) redirect('/dashboard/organizations');

  if (!membership.canEditPatients) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
        <EmptyState title="Sin permiso para editar" description="Pide a un administrador que te permita editar pacientes en este consultorio." />
      </div>
    );
  }

  const { data: patient } = await supabase
    .from('patients')
    .select('*')
    .eq('id', patientId)
    .eq('organization_id', orgId)
    .maybeSingle();
  if (!patient) redirect(`/dashboard/${orgId}/patients`);

  // Los valores nulos de la BD se convierten a cadenas vacías para los inputs.
  const values: PatientInput = {
    first_name: patient.first_name,
    last_name: patient.last_name,
    document_type: patient.document_type,
    document_number: patient.document_number ?? '',
    email: patient.email ?? '',
    phone: patient.phone ?? '',
    date_of_birth: patient.date_of_birth ?? '',
    gender: patient.gender ?? '',
    address: patient.address ?? '',
    city: patient.city ?? '',
    country: patient.country ?? '',
    insurance_provider: patient.insurance_provider ?? '',
    insurance_id: patient.insurance_id ?? '',
    allergies: patient.allergies ?? '',
    medical_notes: patient.medical_notes ?? '',
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader title="Editar paciente" subtitle="Los cambios se guardan en el expediente del paciente." />
      <PatientForm orgId={orgId} patientId={patientId} defaultValues={values} />
    </div>
  );
}
