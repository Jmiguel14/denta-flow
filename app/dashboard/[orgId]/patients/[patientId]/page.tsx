import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { ChevronLeft, Pencil } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getMembership } from '@/lib/patients/access';
import { UUID_RE } from '@/lib/patients/schema';
import { NoteForm } from '@/components/forms/NoteForm';
import { SessionButton } from '@/components/forms/SessionButton';
import { TreatmentForm } from '@/components/forms/TreatmentForm';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils';

const EVENT_LABELS: Record<string, string> = {
  visit: 'Visita',
  diagnosis: 'Diagnóstico',
  treatment_start: 'Inicio de tratamiento',
  treatment_complete: 'Tratamiento completado',
  note: 'Nota',
};

const STATUS: Record<string, { label: string; tone: 'brand' | 'ok' | 'warn' | 'neutral' | 'danger' }> = {
  planned: { label: 'Planeado', tone: 'neutral' },
  in_progress: { label: 'En progreso', tone: 'brand' },
  completed: { label: 'Completado', tone: 'ok' },
  cancelled: { label: 'Cancelado', tone: 'danger' },
};

export default function PatientDetailPage(props: PageProps<'/dashboard/[orgId]/patients/[patientId]'>) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando…</p>}>
      <PatientDetailContent {...props} />
    </Suspense>
  );
}

async function PatientDetailContent({ params }: PageProps<'/dashboard/[orgId]/patients/[patientId]'>) {
  await connection();
  const { orgId, patientId } = await params;
  if (!UUID_RE.test(orgId) || !UUID_RE.test(patientId)) redirect('/dashboard/organizations');

  const supabase = await createClient();
  const membership = await getMembership(supabase, orgId);
  if (!membership) redirect('/dashboard/organizations');

  const { data: patient } = await supabase
    .from('patients')
    .select('*')
    .eq('id', patientId)
    .eq('organization_id', orgId)
    .maybeSingle();
  if (!patient) redirect(`/dashboard/${orgId}/patients`);

  const [{ data: history }, { data: treatments }] = await Promise.all([
    supabase
      .from('patient_history')
      .select('id, event_type, description, created_at')
      .eq('patient_id', patientId)
      .order('created_at', { ascending: false }),
    supabase
      .from('treatments')
      .select('*')
      .eq('patient_id', patientId)
      .eq('organization_id', orgId)
      .order('created_at', { ascending: false }),
  ]);

  const canEdit = membership.canEditPatients;
  const base = `/dashboard/${orgId}/patients`;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <Link href={base} className="inline-flex w-fit items-center gap-1 text-sm text-muted transition-colors hover:text-brand">
        <ChevronLeft className="h-4 w-4" aria-hidden />
        Pacientes
      </Link>

      <Card>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-soft text-lg font-semibold text-brand">
              {patient.first_name.charAt(0)}{patient.last_name.charAt(0)}
            </span>
            <div className="min-w-0">
              <h1 className="text-xl font-semibold text-fg text-balance">{patient.last_name}, {patient.first_name}</h1>
              <p className="text-sm text-muted">{patient.phone ?? 'Sin teléfono'}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge tone={Number(patient.total_debt) > 0 ? 'warn' : 'ok'}>
                  Saldo {Number(patient.total_debt).toFixed(2)}
                </Badge>
                {patient.allergies && <Badge tone="danger">Alergias</Badge>}
              </div>
            </div>
          </div>
          {canEdit && (
            <Link href={`${base}/${patientId}/edit`} className={buttonVariants({ variant: 'secondary' })}>
              <Pencil className="h-4 w-4" aria-hidden />
              Editar
            </Link>
          )}
        </CardContent>
        {patient.allergies && (
          <div className="border-t border-border bg-danger-soft px-5 py-3 text-sm text-danger">
            <strong className="font-semibold">Alergias:</strong> {patient.allergies}
          </div>
        )}
      </Card>

      <section aria-labelledby="treatments-title" className="flex flex-col gap-3">
        <h2 id="treatments-title" className="text-lg font-semibold text-fg">Tratamientos</h2>
        {(treatments ?? []).length === 0 && (
          <EmptyState title="Sin planes de tratamiento" description="Crea el primer plan con su diagnóstico y número de sesiones." />
        )}
        {(treatments ?? []).map((t) => {
          const status = STATUS[t.status] ?? STATUS.planned;
          const closed = t.status === 'completed' || t.status === 'cancelled';
          const progress = Math.min(100, Math.round((t.sessions_completed / t.estimated_sessions) * 100));
          return (
            <Card key={t.id}>
              <CardHeader className="flex-row items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-semibold text-fg text-balance">{t.diagnosis}</h3>
                  <p className="mt-1 whitespace-pre-line text-sm text-muted">{t.treatment_plan}</p>
                </div>
                <Badge tone={status.tone} className="shrink-0">{status.label}</Badge>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Sesiones</span>
                    <span className="font-medium tabular-nums">{t.sessions_completed} de {t.estimated_sessions}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={t.estimated_sessions} aria-valuenow={t.sessions_completed} aria-label="Progreso de sesiones">
                    <div className={cn('h-full rounded-full bg-brand transition-[width] duration-500', progress === 100 && 'bg-ok')} style={{ width: `${progress}%` }} />
                  </div>
                </div>

                {canEdit && (
                  <div className="flex flex-wrap items-center gap-2">
                    {!closed && <SessionButton orgId={orgId} patientId={patientId} treatmentId={t.id} />}
                    <details className="group w-full sm:w-auto">
                      <summary className={cn(buttonVariants({ variant: 'ghost' }), 'cursor-pointer list-none')}>
                        Editar plan
                      </summary>
                      <div className="mt-3 rounded-xl border border-border p-4">
                        <TreatmentForm
                          orgId={orgId}
                          patientId={patientId}
                          treatmentId={t.id}
                          defaultValues={{
                            diagnosis: t.diagnosis,
                            treatment_plan: t.treatment_plan,
                            estimated_sessions: String(t.estimated_sessions),
                            status: t.status as 'planned' | 'in_progress' | 'completed' | 'cancelled',
                          }}
                        />
                      </div>
                    </details>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}

        {canEdit && (
          <details className="group rounded-2xl border border-dashed border-border bg-surface p-4 transition-colors hover:border-brand">
            <summary className="cursor-pointer list-none text-sm font-medium text-brand">+ Nuevo plan de tratamiento</summary>
            <div className="mt-4">
              <TreatmentForm orgId={orgId} patientId={patientId} />
            </div>
          </details>
        )}
      </section>

      <section aria-labelledby="history-title" className="flex flex-col gap-3">
        <h2 id="history-title" className="text-lg font-semibold text-fg">Historial</h2>
        <Card>
          <CardContent>
            <NoteForm orgId={orgId} patientId={patientId} />
          </CardContent>
        </Card>
        <ol className="relative ml-2 flex flex-col gap-4 border-l border-border pl-5">
          {(history ?? []).map((h) => (
            <li key={h.id} className="relative">
              <span className="absolute -left-[26px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand ring-4 ring-bg" aria-hidden />
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="text-sm font-medium text-fg">{EVENT_LABELS[h.event_type] ?? h.event_type}</span>
                <time className="text-xs text-muted" dateTime={h.created_at}>
                  {new Date(h.created_at).toLocaleString('es', { dateStyle: 'medium', timeStyle: 'short' })}
                </time>
              </div>
              {h.description && <p className="mt-1 whitespace-pre-line text-sm text-muted">{h.description}</p>}
            </li>
          ))}
          {(history ?? []).length === 0 && <li className="text-sm text-muted">Sin eventos todavía.</li>}
        </ol>
      </section>
    </div>
  );
}
