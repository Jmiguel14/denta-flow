import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { SignOutButton } from '@/components/layout/SignOutButton';

// Placeholder hasta implementar el selector de consultorios (cambio org-selector).
export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="p-6">Cargando…</p>}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  // Indica que el contenido depende de la petición (sesión en cookies, hora actual).
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/auth/login');

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="text-zinc-700">Sesión iniciada como {user.email}.</p>
      <SignOutButton />
    </main>
  );
}
