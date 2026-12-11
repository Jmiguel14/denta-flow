import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { UserRound, Users, ChevronRight } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';

// Inicio del consultorio. Citas y finanzas se agregan en sus propios cambios.
export default function OrganizationHome(props: PageProps<'/dashboard/[orgId]'>) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando…</p>}>
      <OrganizationHomeContent {...props} />
    </Suspense>
  );
}

async function OrganizationHomeContent({ params }: PageProps<'/dashboard/[orgId]'>) {
  await connection();
  const { orgId } = await params;
  const shortcuts = [
    { href: `/dashboard/${orgId}/patients`, title: 'Pacientes', text: 'Buscar, registrar y dar seguimiento', Icon: UserRound },
    { href: `/dashboard/${orgId}/settings/users`, title: 'Equipo', text: 'Miembros, roles e invitaciones', Icon: Users },
  ];

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-8 sm:px-6">
      <PageHeader title="Inicio" subtitle="Accesos rápidos a las secciones del consultorio." />
      <div className="grid gap-4 sm:grid-cols-2">
        {shortcuts.map(({ href, title, text, Icon }) => (
          <Link key={href} href={href} className="group rounded-2xl transition-transform duration-150 active:scale-[0.99]">
            <Card className="h-full transition-[border-color,box-shadow] duration-150 group-hover:border-brand group-hover:shadow-elevated">
              <CardContent className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                  <Icon className="h-6 w-6" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-fg">{title}</p>
                  <p className="text-sm text-muted">{text}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted transition-colors group-hover:text-brand" aria-hidden />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
