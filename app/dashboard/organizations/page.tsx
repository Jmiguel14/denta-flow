import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { CreateOrganizationForm } from '@/components/forms/CreateOrganizationForm';
import { SignOutButton } from '@/components/layout/SignOutButton';

export default function OrganizationsPage() {
  return (
    <Suspense fallback={<p className="p-6">Cargando…</p>}>
      <OrganizationsList />
    </Suspense>
  );
}

async function OrganizationsList() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/auth/login');

  const { data, error } = await supabase
    .from('organization_users')
    .select('role, organizations(id, name)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true });

  if (error) throw error;

  const orgs = (data ?? []).flatMap((row) => {
    const org = Array.isArray(row.organizations) ? row.organizations[0] : row.organizations;
    return org ? [{ id: org.id as string, name: org.name as string, role: row.role as string }] : [];
  });

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-8 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Tus consultorios</h1>
        <SignOutButton />
      </header>

      {orgs.length === 0 ? (
        <p className="text-zinc-700">Aún no perteneces a ningún consultorio.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {orgs.map((org) => (
            <li key={org.id}>
              <Link
                href={`/dashboard/${org.id}`}
                className="flex items-center justify-between rounded border border-zinc-300 px-4 py-3 hover:bg-zinc-50"
              >
                <span className="font-medium">{org.name}</span>
                <span className="text-sm text-zinc-600">{org.role}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Crear consultorio</h2>
        <CreateOrganizationForm />
      </section>
    </main>
  );
}
