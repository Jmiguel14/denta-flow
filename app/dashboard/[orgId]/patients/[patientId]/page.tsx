import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getMembership } from '@/lib/patients/access';
import { UUID_RE } from '@/lib/patients/schema';
import { NoteForm } from '@/components/forms/NoteForm';
import { SessionButton } from '@/components/forms/SessionButton';
import { TreatmentForm } from '@/components/forms/TreatmentForm';

const EVENT_LABELS: Record<string, string> = {
  visit: 'Visita',
  diagnosis: 'Diagnóstico',
  treatment_start: 'Inicio de tratamiento',
  treatment_complete: 'Tratamiento completado',
  note: 'Nota',
};

export default function PatientDetailPage(props: PageProps<'/dashboard/[orgId]/patients/[patientId]'>) {
  return (
    <Suspense fallback={<p className="p-6">Cargando…</p>}>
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
    <main className="mx-auto w-full max-w-4xl space-y-8 p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href={base} className="text-sm underline">← Pacientes</Link>
          <h1 className="mt-2 text-xl font-semibold">{patient.last_name}, {patient.first_name}</h1>
          <p className="text-sm text-zinc-600">
            {patient.phone ?? 'Sin teléfono'} · Saldo {Number(patient.total_debt).toFixed(2)}
          </p>
          {patient.allergies && (
            <p className="mt-1 text-sm text-red-700">Alergias: {patient.allergies}</p>
          )}
        </div>
        {canEdit && (
          <Link href={`${base}/${patientId}/edit`} className="rounded border border-zinc-300 px-4 py-2 text-sm">
            Editar
          </Link>
        )}
      </header>

      <section aria-labelledby="treatments-title" className="space-y-3">
        <h2 id="treatments-title" className="font-semibold">Tratamientos</h2>
        {(treatments ?? []).length === 0 && <p className="text-sm text-zinc-600">Sin tratamientos.</p>}
        {(treatments ?? []).map((t) => (
          <article key={t.id} className="rounded border border-zinc-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-medium">{t.diagnosis}</h3>
              <span className="text-sm text-zinc-600">
                Sesiones {t.sessions_completed} de {t.estimated_sessions} · {t.status}
              </span>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm">{t.treatment_plan}</p>
            {canEdit && (
              <div className="mt-3 flex flex-wrap gap-2">
                {t.status !== 'completed' && t.status !== 'cancelled' && (
                  <SessionButton orgId={orgId} patientId={patientId} treatmentId={t.id} />
                )}
                <details>
                  <summary className="cursor-pointer text-sm underline">Editar plan</summary>
                  <div className="mt-3">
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
          </article>
        ))}
        {canEdit && (
          <details className="rounded border border-dashed border-zinc-300 p-4">
            <summary className="cursor-pointer text-sm font-medium">Nuevo plan de tratamiento</summary>
            <div className="mt-3">
              <TreatmentForm orgId={orgId} patientId={patientId} />
            </div>
          </details>
        )}
      </section>

      <section aria-labelledby="history-title" className="space-y-3">
        <h2 id="history-title" className="font-semibold">Historial</h2>
        <NoteForm orgId={orgId} patientId={patientId} />
        <ol className="space-y-2">
          {(history ?? []).map((h) => (
            <li key={h.id} className="rounded border border-zinc-100 p-3 text-sm">
              <span className="font-medium">{EVENT_LABELS[h.event_type] ?? h.event_type}</span>
              <span className="ml-2 text-zinc-500">{new Date(h.created_at).toLocaleString('es')}</span>
              {h.description && <p className="mt-1 whitespace-pre-line">{h.description}</p>}
            </li>
          ))}
          {(history ?? []).length === 0 && <li className="text-sm text-zinc-600">Sin eventos.</li>}
        </ol>
      </section>
    </main>
  );
}
