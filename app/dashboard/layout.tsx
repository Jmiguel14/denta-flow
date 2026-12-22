import type { Metadata } from 'next';

// El panel es privado: ninguna de sus páginas debe aparecer en buscadores.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
