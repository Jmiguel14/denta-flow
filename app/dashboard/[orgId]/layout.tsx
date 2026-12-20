import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { getMembership } from '@/lib/patients/access';
import { SignOutButton } from '@/components/layout/SignOutButton';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { OrgNav } from '@/components/layout/OrgNav';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Valida que el usuario pertenezca al consultorio de la URL.
// La membresía viene de lib/patients/access (RLS también filtra cada consulta).
export default function OrganizationLayout({ children, params }: LayoutProps<'/dashboard/[orgId]'>) {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted">Cargando…</div>}>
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

  // Misma membresía que usan las páginas: una sola consulta por petición (cache).
  const membership = await getMembership(orgId);
  if (!membership) redirect('/dashboard/organizations');
  const org = { id: orgId, name: membership.organizationName };

  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-border bg-surface md:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-border px-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-sm font-bold text-brand-fg">D</span>
          <span className="font-semibold text-fg">DentaFlow</span>
        </div>
        <OrgNav orgId={org.id} variant="sidebar" />
        <div className="mt-auto flex flex-col gap-3 border-t border-border p-3">
          <Link href="/dashboard/organizations" className="rounded-xl px-3 py-2 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-fg">
            Cambiar consultorio
          </Link>
          <ThemeToggle />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-border bg-surface/90 px-4 backdrop-blur md:px-8"
          style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
        >
          <div className="flex h-16 min-w-0 items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand text-sm font-bold text-brand-fg md:hidden">D</span>
            <div className="min-w-0">
              <p className="truncate text-xs text-muted md:hidden">DentaFlow</p>
              <p className="truncate font-semibold text-fg">{org.name}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div className="md:hidden">
              <ThemeToggle />
            </div>
            <Link href="/dashboard/organizations" className="hidden rounded-xl px-3 py-2 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-fg sm:inline-flex md:hidden">
              Cambiar
            </Link>
            <SignOutButton />
          </div>
        </header>

        <main className="flex-1 pb-28 md:pb-10">{children}</main>
      </div>

      <OrgNav orgId={org.id} variant="bottom" />
    </div>
  );
}
