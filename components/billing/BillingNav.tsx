import Link from 'next/link';
import { cn } from '@/lib/utils';

type Section = 'invoices' | 'services' | 'reports';

const TABS: { key: Section; label: string; path: string }[] = [
  { key: 'invoices', label: 'Facturas', path: '' },
  { key: 'services', label: 'Servicios', path: '/services' },
  { key: 'reports', label: 'Reportes', path: '/reports' },
];

export function BillingNav({ orgId, active }: { orgId: string; active: Section }) {
  const base = `/dashboard/${orgId}/invoices`;
  return (
    <nav aria-label="Secciones de finanzas" className="inline-flex flex-wrap self-start rounded-xl border border-border bg-surface p-1">
      {TABS.map((t) => (
        <Link
          key={t.key}
          href={`${base}${t.path}`}
          aria-current={active === t.key ? 'page' : undefined}
          className={cn(
            'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
            active === t.key ? 'bg-brand text-brand-fg' : 'text-muted hover:text-fg'
          )}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
