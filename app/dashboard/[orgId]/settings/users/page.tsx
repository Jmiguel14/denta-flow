import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { inviteMember, updateMember, removeMember, cancelInvitation } from './actions';

const ROLES = [
  { value: 'admin', label: 'Administrador' },
  { value: 'dentist', label: 'Odontólogo' },
  { value: 'assistant', label: 'Asistente' },
] as const;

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
  const { error: errorMessage } = await searchParams;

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
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6">
      <header className="flex flex-col gap-2">
        <Link href={`/dashboard/${orgId}`} className="text-sm underline">← Volver al consultorio</Link>
        <h1 className="text-2xl font-semibold">Equipo de {org.name}</h1>
      </header>

      {errorMessage && (
        <p className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm" role="status">
          {errorMessage}
        </p>
      )}

      {!canManage && (
        <p className="text-zinc-700">Solo los administradores pueden cambiar el equipo.</p>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Miembros</h2>
        <ul className="flex flex-col gap-4">
          {(members ?? []).map((m) => {
            const isOwner = m.user_id === org.owner_id;
            const email = emailById.get(m.user_id) ?? '';
            return (
              <li key={m.user_id} className="rounded border border-zinc-300 p-4">
                <p className="font-medium">{email} {isOwner && <span className="text-sm text-zinc-600">(dueño)</span>}</p>
                {canManage && !isOwner ? (
                  <>
                    <form action={updateMember.bind(null, orgId, m.user_id)} className="mt-3 flex flex-col gap-3">
                      <select name="role" defaultValue={m.role} className="rounded border border-zinc-300 px-3 py-2">
                        {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                      </select>
                      <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" name="can_manage_users" defaultChecked={m.can_manage_users} /> Administrar usuarios
                      </label>
                      <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" name="can_view_financial" defaultChecked={m.can_view_financial} /> Ver finanzas
                      </label>
                      <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" name="can_edit_patients" defaultChecked={m.can_edit_patients} /> Editar pacientes
                      </label>
                      <button type="submit" className="w-fit rounded bg-zinc-900 px-4 py-2 text-white">Guardar permisos</button>
                    </form>
                    <form action={removeMember.bind(null, orgId, m.user_id)} className="mt-2">
                      <button type="submit" className="text-sm text-red-600 underline">Retirar del consultorio</button>
                    </form>
                  </>
                ) : (
                  <p className="mt-1 text-sm text-zinc-600">
                    {ROLES.find((r) => r.value === m.role)?.label ?? m.role}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {canManage && (
        <>
          <section className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold">Invitaciones pendientes</h2>
            {(pending ?? []).length === 0 ? (
              <p className="text-zinc-700">No hay invitaciones pendientes.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {(pending ?? []).map((inv) => (
                  <li key={inv.id} className="flex items-center justify-between rounded border border-zinc-300 px-4 py-2">
                    <span>{inv.email} · {ROLES.find((r) => r.value === inv.role)?.label}</span>
                    <form action={cancelInvitation.bind(null, orgId, inv.id)}>
                      <button type="submit" className="text-sm text-red-600 underline">Cancelar</button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold">Invitar miembro</h2>
            <form action={inviteMember.bind(null, orgId)} className="flex flex-col gap-3">
              <input name="email" type="email" required placeholder="email@ejemplo.com" className="rounded border border-zinc-300 px-3 py-2" />
              <select name="role" defaultValue="assistant" className="rounded border border-zinc-300 px-3 py-2">
                {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="can_manage_users" /> Administrar usuarios
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="can_view_financial" /> Ver finanzas
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="can_edit_patients" defaultChecked /> Editar pacientes
              </label>
              <button type="submit" className="w-fit rounded bg-zinc-900 px-4 py-2 text-white">Enviar invitación</button>
            </form>
          </section>
        </>
      )}
    </main>
  );
}
