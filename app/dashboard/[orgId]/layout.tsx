import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { SignOutButton } from '@/components/layout/SignOutButton';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Valida que el usuario pertenezca al consultorio de la URL.
// RLS hace que la consulta devuelva vacío si no es miembro.
export default function OrganizationLayout({ children, params }: LayoutProps<'/dashboard/[orgId]'>) {
  return (
    <Suspense fallback={<p className="p-6">Cargando…</p>}>
      <OrganizationShell params={params as Promise<{ orgId: string }>}>{children}</OrganizationShell>
    </Suspense>
  );
}

async function OrganizationShell({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ orgId: string }>;
}) {
  await connection();
  const { orgId } = await params;

  if (!UUID_RE.test(orgId)) redirect('/dashboard/organizations');

  const supabase = await createClient();
  const { data: org } = await supabase
    .from('organizations')
    .select('id, name')
    .eq('id', orgId)
    .maybeSingle();

  if (!org) redirect('/dashboard/organizations');

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between gap-4 border-b border-zinc-200 px-6 py-4">
        <div className="flex items-center gap-4">
          <span className="font-semibold">{org.name}</span>
          <Link href="/dashboard/organizations" className="text-sm underline">
            Cambiar consultorio
          </Link>
          <Link href={`/dashboard/${org.id}/patients`} className="text-sm underline">
            Pacientes
          </Link>
          <Link href={`/dashboard/${org.id}/settings/users`} className="text-sm underline">
            Equipo
          </Link>
        </div>
        <SignOutButton />
      </header>
      {children}
    </div>
  );
}
