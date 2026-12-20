import type { SupabaseClient } from '@supabase/supabase-js';

export const PAGE_SIZE = 20;

// Cada palabra debe coincidir con nombre, apellido o teléfono.
// Se quitan caracteres con significado en LIKE. La comparación ignora mayúsculas y tildes,
// igual que search_text en la base (migración 010).
export function searchTerms(q: string) {
  return q
    .split(/\s+/)
    .map((t) => t.replace(/[%_*,()\\]/g, ''))
    .map(normalizeSearchText)
    .filter(Boolean)
    .slice(0, 5);
}

export function normalizeSearchText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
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
    query = query.ilike('search_text', `%${term}%`);
  }

  const { data, count, error } = await query;
  if (error) throw new Error(error.message);
  return { patients: data ?? [], total: count ?? 0 };
}
