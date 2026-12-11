import { Suspense } from 'react';
import { LoginForm } from '@/components/forms/LoginForm';
import { AuthShell } from '@/components/layout/AuthShell';
import { Toast } from '@/components/ui/toast';
import { safeNextPath } from '@/lib/auth/redirect';

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando…</p>}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <AuthShell title="Iniciar sesión" subtitle="Accede a tu consultorio en DentaFlow">
      <div className="flex flex-col gap-4">
        {params.error === 'callback' && (
          <Toast tone="error">El enlace no es válido o expiró. Intenta iniciar sesión de nuevo.</Toast>
        )}
        <LoginForm next={safeNextPath(params.next)} />
      </div>
    </AuthShell>
  );
}
