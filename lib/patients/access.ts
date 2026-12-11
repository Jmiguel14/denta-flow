import type { SupabaseClient } from '@supabase/supabase-js';

export type Membership = {
  userId: string;
  canEditPatients: boolean;
  canManageUsers: boolean;
  canViewFinancial: boolean;
};

// Devuelve la membresía del usuario actual en el consultorio, o null si no es miembro.
// Las escrituras siguen protegidas por RLS; esto sirve para decidir respuestas y la UI.
export async function getMembership(supabase: SupabaseClient, orgId: string): Promise<Membership | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('organization_users')
    .select('can_edit_patients, can_manage_users, can_view_financial')
    .eq('organization_id', orgId)
    .eq('user_id', user.id)
    .maybeSingle();

  if (!data) return null;
  return {
    userId: user.id,
    canEditPatients: data.can_edit_patients,
    canManageUsers: data.can_manage_users,
    canViewFinancial: data.can_view_financial,
  };
}
