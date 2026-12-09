import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// Se invoca con POST desde un formulario para evitar cierres de sesión por enlaces.
export async function POST(request: Request) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  return NextResponse.redirect(new URL('/auth/login', request.url), { status: 303 });
}
