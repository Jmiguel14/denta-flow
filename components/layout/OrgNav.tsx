'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Users, UserRound, CalendarDays, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';

type Item = { label: string; href: string; Icon: typeof Home; match: string; enabled: boolean };

// Citas y finanzas se activan cuando existan sus módulos.
function items(orgId: string): Item[] {
  const base = `/dashboard/${orgId}`;
  return [
    { label: 'Inicio', href: base, Icon: Home, match: base, enabled: true },
    { label: 'Pacientes', href: `${base}/patients`, Icon: UserRound, match: `${base}/patients`, enabled: true },
    { label: 'Citas', href: `${base}/appointments`, Icon: CalendarDays, match: `${base}/appointments`, enabled: false },
    { label: 'Finanzas', href: `${base}/invoices`, Icon: Wallet, match: `${base}/invoices`, enabled: false },
    { label: 'Equipo', href: `${base}/settings/users`, Icon: Users, match: `${base}/settings`, enabled: true },
  ];
}

function isActive(pathname: string, match: string, href: string) {
  if (match === href) return pathname === href;
  return pathname === match || pathname.startsWith(`${match}/`);
}

// Barra lateral en escritorio y barra inferior en móvil, con el mismo contenido.
export function OrgNav({ orgId, variant }: { orgId: string; variant: 'sidebar' | 'bottom' }) {
  const pathname = usePathname();
  const list = items(orgId);

  if (variant === 'bottom') {
    return (
      <nav
        aria-label="Navegación principal"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 backdrop-blur md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <ul className="mx-auto grid max-w-md grid-cols-5">
          {list.map(({ label, href, Icon, match, enabled }) => {
            const active = enabled && isActive(pathname, match, href);
            const inner = (
              <span className={cn('flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors', active ? 'text-brand' : 'text-muted', enabled && 'hover:text-fg')}>
                <Icon className={cn('h-5 w-5 transition-transform duration-150', active && 'scale-110')} aria-hidden />
                {label}
              </span>
            );
            return (
              <li key={label}>
                {enabled ? (
                  <Link href={href} aria-current={active ? 'page' : undefined} className="block">
                    {inner}
                  </Link>
                ) : (
                  <span aria-disabled="true" className="block opacity-40">
                    {inner}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="Navegación principal" className="flex flex-col gap-1 p-3">
      {list.map(({ label, href, Icon, match, enabled }) => {
        const active = enabled && isActive(pathname, match, href);
        const cls = cn(
          'flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-150',
          active ? 'bg-brand-soft text-brand' : 'text-muted hover:bg-surface-2 hover:text-fg',
          !enabled && 'pointer-events-none opacity-40'
        );
        return enabled ? (
          <Link key={label} href={href} aria-current={active ? 'page' : undefined} className={cls}>
            <Icon className="h-5 w-5" aria-hidden />
            {label}
          </Link>
        ) : (
          <span key={label} aria-disabled="true" className={cls}>
            <Icon className="h-5 w-5" aria-hidden />
            {label}
          </span>
        );
      })}
    </nav>
  );
}
