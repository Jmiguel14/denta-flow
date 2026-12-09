import { Suspense } from 'react';
import { LoginForm } from '@/components/forms/LoginForm';
import { safeNextPath } from '@/lib/auth/redirect';

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-6">Cargando…</p>}>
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
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center gap-6 p-6">
      <h1 className="text-2xl font-semibold">Iniciar sesión en DentaFlow</h1>
      {params.error === 'callback' && (
        <p className="text-sm text-red-600" role="alert">
          El enlace no es válido o expiró. Intenta iniciar sesión de nuevo.
        </p>
      )}
      <LoginForm next={safeNextPath(params.next)} />
    </main>
  );
}
