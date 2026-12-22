import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';

export type PlanUsage = {
  planCode: string;
  planName: string;
  maxPatients: number | null;
  maxMembers: number | null;
  patientsUsed: number;
  membersUsed: number;
};

// Una lectura por petición: la lista de pacientes, el equipo y el inicio la comparten.
export const getPlanUsage = cache(async (orgId: string): Promise<PlanUsage | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('get_plan_usage', { p_org: orgId });
  if (error) {
    console.error('[plans] usage failed', error.message);
    return null;
  }
  const row = Array.isArray(data) ? data[0] : null;
  if (!row) return null;
  return {
    planCode: row.plan_code,
    planName: row.plan_name,
    maxPatients: row.max_patients,
    maxMembers: row.max_members,
    patientsUsed: Number(row.patients_used),
    membersUsed: Number(row.members_used),
  };
});

export function isPatientLimitReached(usage: PlanUsage | null): boolean {
  return usage?.maxPatients != null && usage.patientsUsed >= usage.maxPatients;
}

export function isMemberLimitReached(usage: PlanUsage | null): boolean {
  return usage?.maxMembers != null && usage.membersUsed >= usage.maxMembers;
}
