import type { ReactNode } from 'react';
import { PublicShell } from '@/components/marketing/PublicShell';
import { LEGAL_UPDATED } from '@/lib/site';

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <PublicShell>
      <article
        className="mx-auto max-w-3xl px-4 py-12 sm:px-6 [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-semibold [&_p]:mt-3 [&_p]:text-sm [&_p]:leading-relaxed [&_p]:text-fg [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:text-sm [&_li]:mt-1"
        style={{ paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))', paddingRight: 'max(16px, env(safe-area-inset-right, 0px))' }}
      >
        <h1 className="text-3xl font-semibold text-balance">{title}</h1>
        <p className="mt-2 text-sm text-muted">Última actualización: {LEGAL_UPDATED}</p>
        <p className="mt-4 rounded-xl border border-border bg-surface-2 p-3 text-xs text-muted">
          Versión preliminar: pendiente de revisión legal antes de considerarla definitiva.
        </p>
        {children}
      </article>
    </PublicShell>
  );
}
