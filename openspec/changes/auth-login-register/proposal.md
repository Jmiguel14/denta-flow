## Por qué
Ninguna pantalla debe ser accesible sin sesión. Se necesita registro, inicio de sesión y protección de rutas con Supabase Auth.

## Qué cambia
- Login en `app/auth/login` y registro en `app/auth/register` (email y contraseña, y OAuth si se habilita).
- Clientes de sesión con `@supabase/ssr` (reemplaza `@supabase/auth-helpers-nextjs`, que ya no tiene soporte).
- `proxy.ts` en la raíz (Next 16 reemplaza `middleware.ts`) que protege `/dashboard/*`.
- Ruta `app/auth/callback/route.ts` y `app/auth/signout/route.ts`.

## Fuera de alcance
- Recuperación de contraseña.
- Creación de la organización (ver `org-selector`).
