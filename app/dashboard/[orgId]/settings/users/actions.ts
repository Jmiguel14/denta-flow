'use server';

import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const inviteSchema = z.object({
  email: z.email('Ingresa un email válido').transform((e) => e.toLowerCase()),
  role: z.enum(['admin', 'dentist', 'assistant']),
  can_manage_users: z.boolean(),
  can_view_financial: z.boolean(),
  can_edit_patients: z.boolean(),
});

const permissionsSchema = z.object({
  role: z.enum(['admin', 'dentist', 'assistant']),
  can_manage_users: z.boolean(),
  can_view_financial: z.boolean(),
  can_edit_patients: z.boolean(),
});

function checkbox(formData: FormData, name: string) {
  return formData.get(name) === 'on';
}

function teamPath(orgId: string, error?: string) {
  return `/dashboard/${orgId}/settings/users${error ? `?error=${encodeURIComponent(error)}` : ''}`;
}

// Verifica que el usuario actual pueda administrar usuarios de la organización.
// La comprobación es de cortesía para la UI; RLS vuelve a validar cada escritura.
async function requireUserAdmin(orgId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const { data: me } = await supabase
    .from('organization_users')
    .select('can_manage_users')
    .eq('organization_id', orgId)
    .eq('user_id', user.id)
    .maybeSingle();

  return { supabase, allowed: Boolean(me?.can_manage_users), userId: user.id };
}

export async function inviteMember(orgId: string, formData: FormData) {
  if (!UUID_RE.test(orgId)) redirect('/dashboard/organizations');
  const { supabase, allowed } = await requireUserAdmin(orgId);
  if (!allowed) redirect(teamPath(orgId, 'No tienes permiso para invitar miembros'));

  const parsed = inviteSchema.safeParse({
    email: String(formData.get('email') ?? '').trim(),
    role: formData.get('role'),
    can_manage_users: checkbox(formData, 'can_manage_users'),
    can_view_financial: checkbox(formData, 'can_view_financial'),
    can_edit_patients: checkbox(formData, 'can_edit_patients'),
  });
  if (!parsed.success) redirect(teamPath(orgId, parsed.error.issues[0].message));
  const input = parsed.data;

  // 1) Registrar la invitación (RLS: solo admins). Upsert permite reenviar.
  const { error: invError } = await supabase.from('organization_invitations').upsert(
    {
      organization_id: orgId,
      email: input.email,
      role: input.role,
      can_manage_users: input.can_manage_users,
      can_view_financial: input.can_view_financial,
      can_edit_patients: input.can_edit_patients,
      accepted_at: null,
    },
    { onConflict: 'organization_id,email' }
  );
  if (invError) redirect(teamPath(orgId, 'No se pudo registrar la invitación'));

  // 2) Enviar el correo con Supabase Auth (service role, solo en servidor).
  const origin = (await headers()).get('origin') ?? process.env.NEXT_PUBLIC_APP_URL;
  const { error: mailError } = await createAdminClient().auth.admin.inviteUserByEmail(input.email, {
    redirectTo: `${origin}/auth/confirm?next=/dashboard&flow=invite`,
    // Marca la cuenta como invitada: hasta definir contraseña, el proxy la redirige.
    data: { invited: true },
  });

  revalidatePath(`/dashboard/${orgId}/settings/users`);

  // Si el email ya tiene cuenta, no se envía correo: la invitación aparece al iniciar sesión.
  if (mailError && !/already|registered|exists/i.test(mailError.message)) {
    // El usuario de Auth se crea aunque el correo falle; se muestra el motivo real.
    console.error('[invite] inviteUserByEmail failed:', mailError.status, mailError.message);
    redirect(
      teamPath(orgId, `La invitación se guardó, pero el correo no salió: ${mailError.message}`)
    );
  }
  redirect(
    teamPath(
      orgId,
      mailError ? 'Ese email ya tiene cuenta: verá la invitación al iniciar sesión' : ''
    )
  );
}

export async function updateMember(orgId: string, memberUserId: string, formData: FormData) {
  if (!UUID_RE.test(orgId) || !UUID_RE.test(memberUserId)) redirect('/dashboard/organizations');
  const { supabase, allowed } = await requireUserAdmin(orgId);
  if (!allowed) redirect(teamPath(orgId, 'No tienes permiso para cambiar permisos'));

  const { data: org } = await supabase
    .from('organizations')
    .select('owner_id')
    .eq('id', orgId)
    .maybeSingle();
  if (org?.owner_id === memberUserId) {
    redirect(teamPath(orgId, 'No se pueden cambiar los permisos del dueño'));
  }

  const parsed = permissionsSchema.safeParse({
    role: formData.get('role'),
    can_manage_users: checkbox(formData, 'can_manage_users'),
    can_view_financial: checkbox(formData, 'can_view_financial'),
    can_edit_patients: checkbox(formData, 'can_edit_patients'),
  });
  if (!parsed.success) redirect(teamPath(orgId, 'Datos de permisos inválidos'));

  const { error } = await supabase
    .from('organization_users')
    .update(parsed.data)
    .eq('organization_id', orgId)
    .eq('user_id', memberUserId);

  revalidatePath(`/dashboard/${orgId}/settings/users`);
  if (error) redirect(teamPath(orgId, 'No se pudieron guardar los permisos'));
  redirect(teamPath(orgId));
}

export async function removeMember(orgId: string, memberUserId: string) {
  if (!UUID_RE.test(orgId) || !UUID_RE.test(memberUserId)) redirect('/dashboard/organizations');
  const { supabase, allowed } = await requireUserAdmin(orgId);
  if (!allowed) redirect(teamPath(orgId, 'No tienes permiso para retirar miembros'));

  const { data: org } = await supabase
    .from('organizations')
    .select('owner_id')
    .eq('id', orgId)
    .maybeSingle();
  if (org?.owner_id === memberUserId) {
    redirect(teamPath(orgId, 'No se puede retirar al dueño del consultorio'));
  }

  const { error } = await supabase
    .from('organization_users')
    .delete()
    .eq('organization_id', orgId)
    .eq('user_id', memberUserId);

  revalidatePath(`/dashboard/${orgId}/settings/users`);
  if (error) redirect(teamPath(orgId, 'No se pudo retirar al miembro'));
  redirect(teamPath(orgId));
}

export async function cancelInvitation(orgId: string, invitationId: string) {
  if (!UUID_RE.test(orgId) || !UUID_RE.test(invitationId)) redirect('/dashboard/organizations');
  const { supabase, allowed } = await requireUserAdmin(orgId);
  if (!allowed) redirect(teamPath(orgId, 'No tienes permiso para cancelar invitaciones'));

  const { error } = await supabase
    .from('organization_invitations')
    .delete()
    .eq('organization_id', orgId)
    .eq('id', invitationId);

  revalidatePath(`/dashboard/${orgId}/settings/users`);
  if (error) redirect(teamPath(orgId, 'No se pudo cancelar la invitación'));
  redirect(teamPath(orgId));
}
