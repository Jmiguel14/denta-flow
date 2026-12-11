import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { notFound, redirect } from 'next/navigation';
import { Clock, Pencil, UserRound } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { UUID_RE } from '@/lib/patients/schema';
import { getAppointment } from '@/lib/appointments/queries';
import { CLINIC_TZ, formatDayLabel, localDateKey, localTime } from '@/lib/appointments/time';
import { STATUS_LABELS, TYPE_LABELS, type AppointmentStatus } from '@/lib/appointments/schema';
import { AppointmentRecordForm } from '@/components/forms/AppointmentRecordForm';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const STATUS_TONE: Record<AppointmentStatus, 'brand' | 'ok' | 'warn' | 'danger' | 'neutral'> = {
  scheduled: 'neutral',
  confirmed: 'brand',
  completed: 'ok',
  cancelled: 'danger',
  no_show: 'warn',
};

export default function AppointmentDetailPage(props: PageProps<'/dashboard/[orgId]/appointments/[appointmentId]'>) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando…</p>}>
      <AppointmentDetailContent {...props} />
    </Suspense>
  );
}

async function AppointmentDetailContent({ params }: PageProps<'/dashboard/[orgId]/appointments/[appointmentId]'>) {
  await connection();
  const { orgId, appointmentId } = await params;
  if (!UUID_RE.test(orgId)) redirect('/dashboard/organizations');
  if (!UUID_RE.test(appointmentId)) notFound();

  const supabase = await createClient();
  const appt = await getAppointment(supabase, orgId, appointmentId);
  if (!appt) notFound();

  const start = new Date(appt.scheduled_at);
  const end = new Date(appt.ends_at);
  const base = `/dashboard/${orgId}/appointments`;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader
        title={appt.patient_name}
        subtitle={`${formatDayLabel(localDateKey(start, CLINIC_TZ))} · ${localTime(start, CLINIC_TZ)} – ${localTime(end, CLINIC_TZ)}`}
        actions={
          <Link href={`${base}/${appointmentId}/edit`} className={cn(buttonVariants({ variant: 'secondary' }))}>
            <Pencil className="h-4 w-4" aria-hidden />
            Editar
          </Link>
        }
      />

      <Card>
        <CardContent className="flex flex-wrap items-center gap-3">
          <Badge tone={STATUS_TONE[appt.status]}>{STATUS_LABELS[appt.status]}</Badge>
          <span className="inline-flex items-center gap-1.5 text-sm text-muted">
            <Clock className="h-4 w-4" aria-hidden />
            {appt.estimated_duration_minutes} min
          </span>
          <span className="text-sm text-muted">{TYPE_LABELS[appt.appointment_type]}</span>
          <Link href={`/dashboard/${orgId}/patients/${appt.patient_id}`} className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-brand underline-offset-4 hover:underline">
            <UserRound className="h-4 w-4" aria-hidden />
            Ver paciente
          </Link>
        </CardContent>
      </Card>

      {appt.notes && (
        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold text-fg">Notas de la cita</h2>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-line text-sm text-fg">{appt.notes}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-fg">Registro de la cita</h2>
          <p className="text-sm text-muted">Marca el resultado y deja el procedimiento realizado.</p>
        </CardHeader>
        <CardContent>
          <AppointmentRecordForm
            orgId={orgId}
            appointmentId={appointmentId}
            currentStatus={appt.status}
            procedure={appt.procedure_description ?? ''}
            dentistNotes={appt.dentist_notes ?? ''}
          />
        </CardContent>
      </Card>

      <Link href={base} className="text-sm font-medium text-brand underline-offset-4 hover:underline">
        ← Volver a la agenda
      </Link>
    </div>
  );
}
