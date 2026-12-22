import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// Next 16: middleware.ts pasó a llamarse proxy.ts.
// Refresca la sesión de Supabase en cada petición y protege /dashboard.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { pathname, search } = request.nextUrl;

  // Invitados nuevos: no pueden entrar al dashboard hasta definir su contraseña.
  const needsPassword =
    Boolean(user?.user_metadata?.invited) && !user?.user_metadata?.password_set;
  if (user && needsPassword && pathname.startsWith('/dashboard')) {
    const setPasswordUrl = request.nextUrl.clone();
    setPasswordUrl.pathname = '/auth/set-password';
    setPasswordUrl.search = '';
    setPasswordUrl.searchParams.set('next', `${pathname}${search}`);
    return NextResponse.redirect(setPasswordUrl);
  }

  if (!user && pathname.startsWith('/dashboard')) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/auth/login';
    loginUrl.search = '';
    loginUrl.searchParams.set('next', `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  // Con sesión, la landing no aplica: el usuario va directo a su panel.
  if (user && pathname === '/') {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = '/dashboard';
    dashboardUrl.search = '';
    return NextResponse.redirect(dashboardUrl);
  }

  if (user && (pathname === '/auth/login' || pathname === '/auth/register')) {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = '/dashboard';
    dashboardUrl.search = '';
    return NextResponse.redirect(dashboardUrl);
  }

  return response;
}

export const config = {
  matcher: ['/', '/dashboard/:path*', '/auth/login', '/auth/register', '/auth/set-password'],
};
