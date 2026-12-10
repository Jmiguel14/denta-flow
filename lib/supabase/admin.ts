import { createClient } from '@supabase/supabase-js';

// Cliente con service role: bypasa RLS. Usar SOLO en el servidor
// (server actions, route handlers). Nunca importarlo en Client Components.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
