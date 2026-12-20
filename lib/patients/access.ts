import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';

export type Membership = {
  userId: string;
  organizationName: string;
  canEditPatients: boolean;
  canManageUsers: boolean;
  canViewFinancial: boolean;
};

// Devuelve la membresía del usuario actual en el consultorio, o null si no es miembro.
// - cache(): layout y página comparten una sola consulta por petición.
// - getClaims(): lee la identidad del JWT verificado, sin una llamada extra a Auth.
// Las escrituras siguen protegidas por RLS; esto sirve para decidir respuestas y la UI.
export const getMembership = cache(async (orgId: string): Promise<Membership | null> => {
  const supabase = await createClient();

  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) return null;

  const { data } = await supabase
    .from('organization_users')
    .select('can_edit_patients, can_manage_users, can_view_financial, organizations(name)')
    .eq('organization_id', orgId)
    .eq('user_id', userId)
    .maybeSingle();

  if (!data) return null;
  // PostgREST devuelve la relación como objeto (FK many-to-one); se acepta arreglo por seguridad.
  const org = Array.isArray(data.organizations) ? data.organizations[0] : data.organizations;
  return {
    userId,
    organizationName: org?.name ?? '',
    canEditPatients: data.can_edit_patients,
    canManageUsers: data.can_manage_users,
    canViewFinancial: data.can_view_financial,
  };
});
