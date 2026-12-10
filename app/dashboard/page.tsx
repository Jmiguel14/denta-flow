import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

// Decide a dónde va el usuario tras iniciar sesión:
// 1 consultorio → directo; varios → selector; ninguno → crea el del registro.
export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="p-6">Cargando…</p>}>
      <DashboardRouter />
    </Suspense>
  );
}

async function DashboardRouter(): Promise<never> {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/auth/login');

  // Primero: convierte invitaciones pendientes del email del usuario en membresías.
  const { error: acceptError } = await supabase.rpc('accept_pending_invitations');
  if (acceptError) throw acceptError;

  // Filtrar por usuario: RLS también devuelve las membresías de otros miembros de sus consultorios.
  const { data: memberships, error } = await supabase
    .from('organization_users')
    .select('organization_id')
    .eq('user_id', user.id);

  if (error) throw error;

  if (memberships.length === 1) redirect(`/dashboard/${memberships[0].organization_id}`);
  if (memberships.length > 1) redirect('/dashboard/organizations');

  // Sin consultorios: el nombre llegó en el registro (ver RegisterForm).
  // Se crea aquí, no en el registro, porque con confirmación de email aún no hay sesión.
  const pendingName = user.user_metadata?.organization_name;
  if (typeof pendingName === 'string' && pendingName.trim().length >= 2) {
    const { data: orgId, error: rpcError } = await supabase.rpc('create_organization', {
      p_name: pendingName,
    });
    if (!rpcError && orgId) redirect(`/dashboard/${orgId}`);
  }

  return redirect('/dashboard/organizations');
}
