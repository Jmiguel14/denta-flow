## 1. Base de datos
- [x] 1.1 Función `accept_pending_invitations()` (migración 004), idempotente y sin distinguir mayúsculas en el email. Criterio: probada en Postgres local.

## 2. Invitaciones
- [x] 2.1 Cliente con service role solo en servidor (`lib/supabase/admin.ts`). Criterio: nunca se importa en Client Components.
- [x] 2.2 Acción `inviteMember`: guarda la invitación (upsert) y envía el correo con Supabase Auth, usando SMTP propio (Resend). Criterio: email nuevo recibe correo; email existente no lo recibe y ve la invitación al entrar.
- [x] 2.3 Aceptación en `/dashboard` antes del routing por consultorios. Criterio: el invitado llega a `/dashboard/[orgId]`.
- [x] 2.4 Ruta `/auth/confirm` que recibe los tokens del enlace de invitación. Criterio: requiere la URL en Redirect URLs de Supabase.
- [x] 2.5 Página `/auth/set-password` para que el invitado nuevo defina su contraseña. Criterio: después puede iniciar sesión con email y contraseña.
- [x] 2.6 Manejo de enlace abierto con otra sesión activa en `/auth/confirm`. Criterio: no cambia de cuenta sin confirmación.

## 3. Administración
- [x] 3.1 Página `/dashboard/[orgId]/settings/users` con miembros, permisos e invitaciones pendientes. Criterio: solo admins ven los controles de edición.
- [x] 3.2 Editar permisos y retirar miembros (no al dueño). Criterio: un no-admin recibe rechazo.
- [x] 3.3 Cancelar invitaciones pendientes. Criterio: la invitación desaparece de la lista.
- [x] 3.4 Filtrar membresías por usuario en el selector y en `/dashboard`. Criterio: cada usuario ve solo sus consultorios.

## 4. Verificación
- [x] 4.1 `npm run lint`, `tsc` y `npm run build` sin errores.
- [x] 4.2 Migración 004 aplicada en Supabase y envío de correo funcionando con Resend.
- [ ] 4.3 Prueba manual del flujo nuevo: invitado nuevo define contraseña, cierra sesión y vuelve a entrar con email y contraseña. Criterio: flujo completo.
- [ ] 4.4 Prueba manual del caso de sesión abierta con otra cuenta. Criterio: aparece la pantalla de elección.

## 5. Contraseña pendiente (corner case)
- [x] 5.1 Marcar la cuenta invitada con `user_metadata.invited` y la contraseña definida con `password_set`. Criterio: flags presentes tras la invitación y tras definir contraseña.
- [x] 5.2 `proxy.ts` redirige a `/auth/set-password` mientras no esté definida. Criterio: `/dashboard` no es accesible sin contraseña.
- [x] 5.3 `/auth/set-password` no vuelve a pedir la contraseña si ya existe. Criterio: el enlace reabierto va al dashboard.
- [ ] 5.4 Prueba manual: abrir el enlace, salir sin definir la contraseña, volver a abrirlo y confirmar que vuelve a pedirla. Criterio: no entra al dashboard sin contraseña.
