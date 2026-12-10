import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { PAGE_SIZE, listPatients } from '@/lib/patients/queries';
import { UUID_RE } from '@/lib/patients/schema';

export default function PatientsPage(props: PageProps<'/dashboard/[orgId]/patients'>) {
  return (
    <Suspense fallback={<p className="p-6">Cargando…</p>}>
      <PatientsContent {...props} />
    </Suspense>
  );
}

async function PatientsContent({ params, searchParams }: PageProps<'/dashboard/[orgId]/patients'>) {
  await connection();
  const { orgId } = await params;
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 100) : '';
  const parsedPage = Number(typeof sp.page === 'string' ? sp.page : '1');
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  if (!UUID_RE.test(orgId)) redirect('/dashboard/organizations');

  const supabase = await createClient();
  const { patients, total } = await listPatients(supabase, orgId, q, page);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const qParam = q ? `&q=${encodeURIComponent(q)}` : '';

  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Pacientes</h1>
        <Link
          href={`/dashboard/${orgId}/patients/new`}
          className="rounded bg-zinc-900 px-4 py-2 text-sm text-white"
        >
          Nuevo paciente
        </Link>
      </div>

      <form method="get" className="mb-4 flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar por nombre o teléfono"
          className="w-full max-w-sm rounded border border-zinc-300 px-3 py-2"
        />
        <button type="submit" className="rounded border border-zinc-300 px-4 py-2 text-sm">
          Buscar
        </button>
      </form>

      {patients.length === 0 ? (
        <p className="text-zinc-600">{q ? 'No hay pacientes que coincidan.' : 'Aún no hay pacientes.'}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 text-zinc-600">
              <tr>
                <th className="py-2 pr-4">Paciente</th>
                <th className="py-2 pr-4">Teléfono</th>
                <th className="py-2 pr-4">Última visita</th>
                <th className="py-2 pr-4">Saldo</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p.id} className="border-b border-zinc-100">
                  <td className="py-2 pr-4">
                    <Link href={`/dashboard/${orgId}/patients/${p.id}`} className="underline">
                      {p.last_name}, {p.first_name}
                    </Link>
                  </td>
                  <td className="py-2 pr-4">{p.phone ?? '—'}</td>
                  <td className="py-2 pr-4">{p.last_visit ?? '—'}</td>
                  <td className="py-2 pr-4">{Number(p.total_debt).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <nav className="mt-4 flex items-center gap-3 text-sm" aria-label="Paginación">
        {page > 1 && (
          <Link href={`?page=${page - 1}${qParam}`} className="underline">Anterior</Link>
        )}
        <span className="text-zinc-600">Página {page} de {pages}</span>
        {page < pages && (
          <Link href={`?page=${page + 1}${qParam}`} className="underline">Siguiente</Link>
        )}
      </nav>
    </main>
  );
}
