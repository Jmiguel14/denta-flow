import { PLAN_LIMIT_MESSAGE } from '@/lib/plans/limits';
import { planDemoUrl } from '@/lib/plans/limits';
import { isMemberLimitReached, isPatientLimitReached, type PlanUsage } from '@/lib/plans/usage';

// Uso del plan frente a sus límites. Lo usan la lista de pacientes y el equipo.
export function PlanUsageNotice({
  usage,
  orgName,
  kind,
}: {
  usage: PlanUsage;
  orgName: string;
  kind: 'patients' | 'members';
}) {
  const max = kind === 'patients' ? usage.maxPatients : usage.maxMembers;
  if (max == null) return null;

  const used = kind === 'patients' ? usage.patientsUsed : usage.membersUsed;
  const reached = kind === 'patients' ? isPatientLimitReached(usage) : isMemberLimitReached(usage);
  const noun = kind === 'patients' ? 'pacientes' : 'miembros';

  return (
    <div
      className={
        reached
          ? 'flex flex-col gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm sm:flex-row sm:items-center sm:justify-between'
          : 'rounded-2xl border border-border bg-surface px-4 py-3 text-sm text-muted'
      }
      data-limit={reached ? PLAN_LIMIT_MESSAGE : undefined}
    >
      <p>
        <span className="font-medium text-fg">
          {used} de {max} {noun}
        </span>{' '}
        en tu plan {usage.planName.toLowerCase()}.
        {reached && ' Llegaste al límite: para agregar más, pide una demo y te mostramos el plan que necesitas.'}
      </p>
      {reached && (
        <a
          href={planDemoUrl(orgName)}
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-brand px-4 font-medium text-brand-fg transition-colors hover:bg-brand-hover"
        >
          Pedir demo
        </a>
      )}
    </div>
  );
}
