import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { inviteMember, updateMember, removeMember, cancelInvitation } from './actions';
import { InviteMemberForm } from '@/components/forms/InviteMemberForm';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/badge';
import { SubmitButton } from '@/components/ui/submit-button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/input';
import { Toast } from '@/components/ui/toast';
import { ROLES } from '@/lib/roles/defaults';
import { getPlanUsage, isMemberLimitReached } from '@/lib/plans/usage';
import { PlanUsageNotice } from '@/components/plans/PlanUsageNotice';



export default function TeamPage(props: PageProps<'/dashboard/[orgId]/settings/users'>) {
  return (
    <Suspense fallback={<p className="p-6">Cargando…</p>}>
      <TeamContent {...props} />
    </Suspense>
  );
}

async function TeamContent({ params, searchParams }: PageProps<'/dashboard/[orgId]/settings/users'>) {
  await connection();
  const { orgId } = await params;
  const { error: errorMessage, notice } = await searchParams;

  const supabase = await createClient();
  const usage = await getPlanUsage(orgId);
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

  const { data: org } = await supabase
    .from('organizations')
    .select('id, name, owner_id')
    .eq('id', orgId)
    .maybeSingle();
  if (!org) redirect('/dashboard/organizations');

  const canManage = Boolean(me?.can_manage_users);

  const { data: members } = await supabase
    .from('organization_users')
    .select('user_id, role, can_manage_users, can_view_financial, can_edit_patients')
    .eq('organization_id', orgId)
    .order('created_at', { ascending: true });

  const { data: pending } = canManage
    ? await supabase
        .from('organization_invitations')
        .select('id, email, role')
        .eq('organization_id', orgId)
        .is('accepted_at', null)
        .order('created_at', { ascending: true })
    : { data: [] };

  // Los emails viven en auth.users: se obtienen con service role, solo para mostrar.
  const admin = createAdminClient();
  const emailById = new Map<string, string>();
  await Promise.all(
    (members ?? []).map(async (m) => {
      const { data } = await admin.auth.admin.getUserById(m.user_id);
      emailById.set(m.user_id, data.user?.email ?? 'Sin email');
    })
  );

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader title="Equipo" subtitle={`Miembros e invitaciones de ${org.name}`} />

      {notice && <Toast tone="success">{notice}</Toast>}
      {errorMessage && <Toast tone="error">{errorMessage}</Toast>}

      {!canManage && (
        <Toast tone="info">Solo los administradores pueden cambiar el equipo. Puedes ver a los miembros.</Toast>
      )}

      <section className="flex flex-col gap-3" aria-labelledby="members-title">
        <h2 id="members-title" className="text-lg font-semibold text-fg">Miembros</h2>
        <ul className="flex flex-col gap-3">
          {(members ?? []).map((m) => {
            const isOwner = m.user_id === org.owner_id;
            const email = emailById.get(m.user_id) ?? '';
            const roleLabel = ROLES.find((r) => r.value === m.role)?.label ?? m.role;
            const editable = canManage && !isOwner;
            return (
              <li key={m.user_id}>
                <Card>
                  <CardContent className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand">
                          {email.charAt(0).toUpperCase() || '?'}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-fg">{email}</p>
                          <p className="text-sm text-muted">{roleLabel}</p>
                        </div>
                      </div>
                      {isOwner && <Badge tone="brand">Dueño</Badge>}
                    </div>

                    {editable && (
                      <div className="flex flex-col gap-4 border-t border-border pt-4">
                        <form action={updateMember.bind(null, orgId, m.user_id)} className="flex flex-col gap-4">
                          <Field label="Rol" htmlFor={`role-${m.user_id}`}>
                            <Select id={`role-${m.user_id}`} name="role" defaultValue={m.role}>
                              {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                            </Select>
                          </Field>
                          <PermissionCheckboxes
                            defaults={{
                              can_manage_users: m.can_manage_users,
                              can_view_financial: m.can_view_financial,
                              can_edit_patients: m.can_edit_patients,
                            }}
                          />
                          <SubmitButton pendingLabel="Guardando…" className="w-full sm:w-fit">Guardar permisos</SubmitButton>
                        </form>
                        <form action={removeMember.bind(null, orgId, m.user_id)}>
                          <SubmitButton pendingLabel="Retirando…" variant="danger" className="w-full sm:w-auto">Retirar del consultorio</SubmitButton>
                        </form>
                      </div>
                    )}

                    {!editable && (
                      <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                        {m.can_manage_users && <Badge tone="brand">Administra usuarios</Badge>}
                        {m.can_view_financial && <Badge tone="brand">Ve finanzas</Badge>}
                        {m.can_edit_patients && <Badge tone="brand">Edita pacientes</Badge>}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      </section>

      {canManage && (
        <>
          <section className="flex flex-col gap-3" aria-labelledby="pending-title">
            <h2 id="pending-title" className="text-lg font-semibold text-fg">Invitaciones pendientes</h2>
            {(pending ?? []).length === 0 ? (
              <p className="text-sm text-muted">No hay invitaciones pendientes.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {(pending ?? []).map((inv) => (
                  <li key={inv.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3 shadow-soft">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-fg">{inv.email}</p>
                      <p className="text-sm text-muted">{ROLES.find((r) => r.value === inv.role)?.label}</p>
                    </div>
                    <form action={cancelInvitation.bind(null, orgId, inv.id)}>
                      <SubmitButton pendingLabel="Cancelando…" variant="ghost" size="md" className="text-danger hover:text-danger">Cancelar</SubmitButton>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {usage && <PlanUsageNotice usage={usage} orgName={org?.name ?? ''} kind="members" />}

          {isMemberLimitReached(usage) ? null : (
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-fg">Invitar miembro</h2>
                <p className="text-sm text-muted">Enviaremos un correo con el enlace para unirse.</p>
              </CardHeader>
              <CardContent>
                <InviteMemberForm action={inviteMember.bind(null, orgId)} />
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

// Casillas de permisos: se marcan con el color de marca.
function PermissionCheckboxes({
  defaults,
}: {
  defaults: { can_manage_users: boolean; can_view_financial: boolean; can_edit_patients: boolean };
}) {
  const items: { name: keyof typeof defaults; label: string }[] = [
    { name: 'can_manage_users', label: 'Administrar usuarios' },
    { name: 'can_view_financial', label: 'Ver finanzas' },
    { name: 'can_edit_patients', label: 'Editar pacientes' },
  ];
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-sm font-medium text-fg">Permisos</legend>
      {items.map(({ name, label }) => (
        <label key={name} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-fg">
          <input type="checkbox" name={name} defaultChecked={defaults[name]} className="h-5 w-5 accent-[var(--brand)]" />
          {label}
        </label>
      ))}
    </fieldset>
  );
}
