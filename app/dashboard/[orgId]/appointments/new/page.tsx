import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { UUID_RE } from '@/lib/patients/schema';
import { listPatientOptions } from '@/lib/appointments/queries';
import { isValidDate, todayInClinic } from '@/lib/appointments/time';
import { AppointmentForm } from '@/components/forms/AppointmentForm';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';

export default function NewAppointmentPage(props: PageProps<'/dashboard/[orgId]/appointments/new'>) {
  return (
    <Suspense fallback={<p className="p-6">Cargando…</p>}>
      <NewAppointmentContent {...props} />
    </Suspense>
  );
}

async function NewAppointmentContent({ params, searchParams }: PageProps<'/dashboard/[orgId]/appointments/new'>) {
  await connection();
  const { orgId } = await params;
  if (!UUID_RE.test(orgId)) redirect('/dashboard/organizations');

  const sp = await searchParams;
  const rawDate = typeof sp.date === 'string' ? sp.date : '';
  const date = isValidDate(rawDate) ? rawDate : todayInClinic();
  const patientParam = typeof sp.patient === 'string' ? sp.patient : '';

  const supabase = await createClient();
  const patients = await listPatientOptions(supabase, orgId);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader title="Nueva cita" subtitle="Elige paciente, fecha y hora. Si el horario se cruza con otra cita, no se guarda." />
      <Card>
        <CardContent>
          <AppointmentForm
            orgId={orgId}
            patients={patients}
            defaults={{
              patient_id: UUID_RE.test(patientParam) ? patientParam : '',
              date,
              time: '09:00',
              estimated_duration_minutes: 30,
              appointment_type: 'consultation',
              notes: '',
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
