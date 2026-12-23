import { Analytics } from '@vercel/analytics/next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { CONTACT_EMAIL, OPERATOR_NAME, WHATSAPP_DISPLAY, WHATSAPP_URL } from '@/lib/site';

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg text-fg">
      <header
        className="sticky top-0 z-10 border-b border-border bg-bg/90 backdrop-blur"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6"
          style={{ paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))', paddingRight: 'max(16px, env(safe-area-inset-right, 0px))' }}
        >
          <Link href="/" aria-label="DentaFlow, inicio" className="shrink-0">
            <BrandLogo className="h-8 w-auto" />
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/#funciones" className="hidden text-muted transition-colors hover:text-fg sm:inline">Funciones</Link>
            <Link href="/#preguntas" className="hidden text-muted transition-colors hover:text-fg sm:inline">Preguntas</Link>
            <Link href="/auth/login" className="rounded-xl px-3 py-2 text-fg transition-colors hover:bg-surface-2">Ingresar</Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>
      {/* Analítica solo en páginas públicas: el panel no se mide. */}
      <Analytics />

      <footer className="border-t border-border bg-surface">
        <div
          className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10 text-sm text-muted sm:px-6 md:flex-row md:items-start md:justify-between"
          style={{ paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))', paddingRight: 'max(16px, env(safe-area-inset-right, 0px))' }}
        >
          <div className="flex flex-col gap-2">
            <BrandLogo className="h-7 w-auto" />
            <p>Operado por {OPERATOR_NAME} (persona natural).</p>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-medium text-fg">Contacto</p>
            <a href={WHATSAPP_URL} className="hover:text-fg">WhatsApp: {WHATSAPP_DISPLAY}</a>
            <p className="break-all select-all">{CONTACT_EMAIL}</p>
          </div>
          <nav className="flex flex-col gap-2">
            <p className="font-medium text-fg">Legal</p>
            <Link href="/privacidad" className="hover:text-fg">Política de privacidad</Link>
            <Link href="/terminos" className="hover:text-fg">Términos de uso</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
