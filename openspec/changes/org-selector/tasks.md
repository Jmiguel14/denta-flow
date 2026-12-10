## 1. Creación de organización
- [x] 1.1 Función RPC `create_organization(p_name)` transaccional que crea la org y la membresía admin. Criterio: si falla una inserción, no queda nada a medias.
- [x] 1.2 Crear el consultorio en el primer acceso con sesión si el usuario no tiene ninguno, usando el nombre del registro. Criterio: tras confirmar email y entrar, llega a `/dashboard/[orgId]`.

## 2. Selección
- [x] 2.1 Redirección en `/dashboard` según número de organizaciones. Criterio: 1 org → directo; N orgs → selector.
- [x] 2.2 Página `/dashboard/organizations` con lista y formulario de creación. Criterio: lista solo las orgs del usuario (RLS).
- [x] 2.3 `hooks/useOrganization.ts` y layout `/dashboard/[orgId]` con validación de membresía. Criterio: `orgId` disponible y acceso ajeno redirigido.

## 3. Verificación
- [x] 3.1 Migración 003 probada en Postgres 16 local: creación, permisos, nombre duplicado y aislamiento entre usuarios. Criterio: resultados esperados.
- [ ] 3.2 Usuario aplica `003_create_organization.sql` en Supabase. Criterio: la función aparece en Database → Functions.
- [ ] 3.3 Prueba manual con dos usuarios: no ven las orgs del otro. Criterio: confirmado en localhost.
