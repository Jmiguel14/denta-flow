## 1. Clientes de sesión
- [x] 1.1 Instalar `@supabase/ssr` y retirar `auth-helpers`. Criterio: `package.json` sin auth-helpers.
- [x] 1.2 Crear clientes de navegador y servidor en `lib/supabase/`. Criterio: lectura de sesión en Server Component funciona.

## 2. Páginas
- [x] 2.1 Formulario de login con React Hook Form y Zod. Criterio: valida email y contraseña y muestra errores.
- [x] 2.2 Formulario de registro (email, contraseña, nombre, nombre del consultorio). Criterio: crea usuario y pasa a la creación de organización.
- [x] 2.3 Ruta callback y signout. Criterio: el cierre de sesión limpia cookies y redirige a login.

## 3. Protección de rutas
- [x] 3.1 `proxy.ts` que protege `/dashboard/*`. Criterio: sin sesión redirige a `/auth/login`.
- [x] 3.2 Hook `hooks/useAuth.ts`. Criterio: expone usuario, signIn, signUp y signOut.

## 4. Verificación
- [x] 4.1 Flujo registro → login → dashboard → logout en localhost. Criterio: sin errores en consola.
- [x] 4.2 `npm run lint` y `npm run build` sin errores.
