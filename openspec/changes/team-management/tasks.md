## 1. Listado
- [ ] 1.1 Página de miembros de la org. Criterio: muestra nombre, rol y permisos.

## 2. Invitaciones
- [ ] 2.1 Invitar por email con rol y permisos. Criterio: se crea invitación y se envía el correo de Supabase Auth.
- [ ] 2.2 Aceptar invitación y crear fila en `organization_users`. Criterio: el invitado ve la org al iniciar sesión.

## 3. Administración
- [ ] 3.1 Editar permisos (solo admin). Criterio: un no-admin recibe 403.
- [ ] 3.2 Retirar miembro. Criterio: pierde acceso de inmediato (RLS).
