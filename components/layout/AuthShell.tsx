import Link from 'next/link';
import type { ReactNode } from 'react';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { BrandLogo } from '@/components/brand/BrandLogo';

// Contenedor de pantallas de acceso: centrado, con marca y una tarjeta limpia.
export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <main className="relative flex min-h-dvh items-center justify-center px-4 py-10 sm:px-6" style={{ paddingTop: 'max(2.5rem, env(safe-area-inset-top, 0px))' }}>
      <div className="absolute right-4 top-4" style={{ top: 'max(1rem, env(safe-area-inset-top, 0px))' }}>
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <BrandLogo className="h-10 w-auto" />
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold text-fg text-balance">{title}</h1>
            {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-soft">{children}</div>
        <nav className="mt-6 flex justify-center gap-4 text-xs text-muted" aria-label="Legal">
          <Link href="/privacidad" className="hover:text-fg">Privacidad</Link>
          <Link href="/terminos" className="hover:text-fg">Términos</Link>
        </nav>
      </div>
    </main>
  );
}
