import { Suspense } from 'react';
import { connection } from 'next/server';
import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { UUID_RE } from '@/lib/patients/schema';
import { getAppointment, listPatientOptions } from '@/lib/appointments/queries';
import { CLINIC_TZ, localDateKey, localTime } from '@/lib/appointments/time';
import { AppointmentForm } from '@/components/forms/AppointmentForm';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';

export default function EditAppointmentPage(props: PageProps<'/dashboard/[orgId]/appointments/[appointmentId]/edit'>) {
  return (
    <Suspense fallback={<p className="p-6">Cargando…</p>}>
      <EditAppointmentContent {...props} />
    </Suspense>
  );
}

async function EditAppointmentContent({ params }: PageProps<'/dashboard/[orgId]/appointments/[appointmentId]/edit'>) {
  await connection();
  const { orgId, appointmentId } = await params;
  if (!UUID_RE.test(orgId)) redirect('/dashboard/organizations');
  if (!UUID_RE.test(appointmentId)) notFound();

  const supabase = await createClient();
  const [appt, patients] = await Promise.all([
    getAppointment(supabase, orgId, appointmentId),
    listPatientOptions(supabase, orgId),
  ]);
  if (!appt) notFound();

  const start = new Date(appt.scheduled_at);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader title="Editar cita" subtitle="Si cambias el horario, se vuelve a validar que no se cruce con otra cita." />
      <Card>
        <CardContent>
          <AppointmentForm
            orgId={orgId}
            appointmentId={appointmentId}
            patients={patients}
            defaults={{
              patient_id: appt.patient_id,
              date: localDateKey(start, CLINIC_TZ),
              time: localTime(start, CLINIC_TZ),
              estimated_duration_minutes: appt.estimated_duration_minutes,
              appointment_type: appt.appointment_type,
              notes: appt.notes ?? '',
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
