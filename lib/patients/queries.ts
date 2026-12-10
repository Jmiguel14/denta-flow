import type { SupabaseClient } from '@supabase/supabase-js';

export const PAGE_SIZE = 20;

// Cada palabra debe coincidir con nombre, apellido o teléfono.
// Se quitan caracteres con significado en el filtro de PostgREST.
export function searchTerms(q: string) {
  return q
    .split(/\s+/)
    .map((t) => t.replace(/[%_*,()\\]/g, ''))
    .filter(Boolean)
    .slice(0, 5);
}

export async function listPatients(supabase: SupabaseClient, orgId: string, q: string, page: number) {
  const from = (page - 1) * PAGE_SIZE;
  let query = supabase
    .from('patients')
    .select('id, first_name, last_name, phone, last_visit, total_debt', { count: 'exact' })
    .eq('organization_id', orgId)
    .order('last_name')
    .order('first_name')
    .range(from, from + PAGE_SIZE - 1);

  for (const term of searchTerms(q)) {
    query = query.or(
      `first_name.ilike.%${term}%,last_name.ilike.%${term}%,phone.ilike.%${term}%`
    );
  }

  const { data, count, error } = await query;
  if (error) throw new Error(error.message);
  return { patients: data ?? [], total: count ?? 0 };
}
