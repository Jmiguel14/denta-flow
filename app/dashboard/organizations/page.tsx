import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { CreateOrganizationForm } from '@/components/forms/CreateOrganizationForm';
import { SignOutButton } from '@/components/layout/SignOutButton';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ROLES } from '@/lib/roles/defaults';

export default function OrganizationsPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando…</p>}>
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
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-8 sm:px-6">
      <PageHeader
        title="Tus consultorios"
        subtitle="Elige un consultorio o crea uno nuevo."
        actions={
          <>
            <ThemeToggle />
            <SignOutButton />
          </>
        }
      />

      {orgs.length === 0 ? (
        <p className="text-muted">Aún no perteneces a ningún consultorio.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {orgs.map((org) => (
            <li key={org.id}>
              <Link
                href={`/dashboard/${org.id}`}
                className="group flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3 shadow-soft transition-[border-color,box-shadow,transform] duration-150 hover:border-brand hover:shadow-elevated active:scale-[0.99]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft font-semibold text-brand">
                    {org.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-fg">{org.name}</p>
                    <Badge tone="brand" className="mt-0.5">
                      {ROLES.find((r) => r.value === org.role)?.label ?? org.role}
                    </Badge>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-fg">Crear consultorio</h2>
          <p className="text-sm text-muted">Serás el administrador del nuevo consultorio.</p>
        </CardHeader>
        <CardContent>
          <CreateOrganizationForm />
        </CardContent>
      </Card>
    </main>
  );
}
