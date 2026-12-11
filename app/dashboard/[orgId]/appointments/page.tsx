import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { UUID_RE } from '@/lib/patients/schema';
import { listAppointments, type AppointmentRow } from '@/lib/appointments/queries';
import {
  CLINIC_TZ,
  addDays,
  formatDayLabel,
  isValidDate,
  localDateKey,
  localTime,
  startOfWeek,
  todayInClinic,
  zonedToInstant,
} from '@/lib/appointments/time';
import { STATUS_LABELS, TYPE_LABELS, type AppointmentStatus } from '@/lib/appointments/schema';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils';

type View = 'week' | 'day';

const STATUS_TONE: Record<AppointmentStatus, 'brand' | 'ok' | 'warn' | 'danger' | 'neutral'> = {
  scheduled: 'neutral',
  confirmed: 'brand',
  completed: 'ok',
  cancelled: 'danger',
  no_show: 'warn',
};

export default function AppointmentsPage(props: PageProps<'/dashboard/[orgId]/appointments'>) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando…</p>}>
      <AppointmentsContent {...props} />
    </Suspense>
  );
}

async function AppointmentsContent({ params, searchParams }: PageProps<'/dashboard/[orgId]/appointments'>) {
  await connection();
  const { orgId } = await params;
  if (!UUID_RE.test(orgId)) redirect('/dashboard/organizations');

  const sp = await searchParams;
  const view: View = sp.view === 'day' ? 'day' : 'week';
  const rawDate = typeof sp.date === 'string' ? sp.date : '';
  const date = isValidDate(rawDate) ? rawDate : todayInClinic();

  // Rango y días visibles, calculados en la zona del consultorio.
  const firstDay = view === 'week' ? startOfWeek(date) : date;
  const days = view === 'week' ? Array.from({ length: 7 }, (_, i) => addDays(firstDay, i)) : [date];
  const rangeEnd = addDays(firstDay, days.length);
  const from = zonedToInstant(firstDay, '00:00', CLINIC_TZ).toISOString();
  const to = zonedToInstant(rangeEnd, '00:00', CLINIC_TZ).toISOString();

  const supabase = await createClient();
  const rows = await listAppointments(supabase, orgId, from, to);

  const byDay = new Map<string, AppointmentRow[]>();
  for (const row of rows) {
    const key = localDateKey(new Date(row.scheduled_at), CLINIC_TZ);
    byDay.set(key, [...(byDay.get(key) ?? []), row]);
  }

  const step = view === 'week' ? 7 : 1;
  const base = `/dashboard/${orgId}/appointments`;
  const href = (d: string, v: View = view) => `${base}?view=${v}&date=${d}`;
  const rangeLabel =
    view === 'week'
      ? `${formatDayLabel(firstDay)} – ${formatDayLabel(addDays(rangeEnd, -1))}`
      : formatDayLabel(date);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <PageHeader
        title="Citas"
        subtitle={rangeLabel}
        actions={
          <Link href={`${base}/new?date=${date}`} className={cn(buttonVariants({ variant: 'primary' }), 'hidden md:inline-flex')}>
            <Plus className="h-4 w-4" aria-hidden />
            Nueva cita
          </Link>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-border bg-surface p-1" role="tablist" aria-label="Vista">
          {(['day', 'week'] as const).map((v) => (
            <Link
              key={v}
              href={href(date, v)}
              role="tab"
              aria-selected={view === v}
              className={cn(
                'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                view === v ? 'bg-brand text-brand-fg' : 'text-muted hover:text-fg'
              )}
            >
              {v === 'day' ? 'Día' : 'Semana'}
            </Link>
          ))}
        </div>
        <nav className="flex items-center gap-2" aria-label="Navegar fechas">
          <Link href={href(addDays(firstDay, -step))} className={cn(buttonVariants({ variant: 'secondary', size: 'icon' }))} aria-label="Anterior">
            <ChevronLeft className="h-4 w-4" aria-hidden />
          </Link>
          <Link href={href(todayInClinic())} className={cn(buttonVariants({ variant: 'secondary' }), 'px-4')}>
            Hoy
          </Link>
          <Link href={href(addDays(firstDay, step))} className={cn(buttonVariants({ variant: 'secondary', size: 'icon' }))} aria-label="Siguiente">
            <ChevronRight className="h-4 w-4" aria-hidden />
          </Link>
        </nav>
      </div>

      {rows.length === 0 && (
        <EmptyState
          icon={<CalendarDays className="h-6 w-6" aria-hidden />}
          title="Sin citas en este periodo"
          description="Agenda una cita para verla aquí."
          action={
            <Link href={`${base}/new?date=${date}`} className={cn(buttonVariants({ variant: 'primary' }))}>
              <Plus className="h-4 w-4" aria-hidden />
              Nueva cita
            </Link>
          }
        />
      )}

      <div className={cn('grid gap-4', view === 'week' && 'lg:grid-cols-7')}>
        {days.map((day) => {
          const items = byDay.get(day) ?? [];
          const isToday = day === todayInClinic();
          return (
            <section key={day} aria-labelledby={`day-${day}`} className="flex min-w-0 flex-col gap-2">
              <h2
                id={`day-${day}`}
                className={cn(
                  'flex items-baseline justify-between gap-2 text-sm font-semibold',
                  isToday ? 'text-brand' : 'text-fg'
                )}
              >
                <span className="truncate">{view === 'week' ? formatDayLabel(day).split(',')[0] : formatDayLabel(day)}</span>
                {view === 'week' && <span className="shrink-0 text-xs font-normal text-muted">{day.slice(8)}</span>}
              </h2>
              {items.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border px-3 py-4 text-center text-xs text-muted">Sin citas</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {items.map((a) => (
                    <li key={a.id}>
                      <Link
                        href={`${base}/${a.id}`}
                        className="flex flex-col gap-1 rounded-xl border border-border bg-surface px-3 py-2.5 shadow-soft transition-[border-color,box-shadow] duration-150 hover:border-brand hover:shadow-elevated"
                      >
                        <span className="text-xs font-medium tabular-nums text-muted">
                          {localTime(new Date(a.scheduled_at), CLINIC_TZ)} – {localTime(new Date(a.ends_at), CLINIC_TZ)}
                        </span>
                        <span className="truncate text-sm font-medium text-fg">{a.patient_name}</span>
                        <span className="flex flex-wrap items-center gap-1.5">
                          <Badge tone={STATUS_TONE[a.status]}>{STATUS_LABELS[a.status]}</Badge>
                          <span className="text-xs text-muted">{TYPE_LABELS[a.appointment_type]}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
