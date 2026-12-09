## 1. Creación de organización
- [ ] 1.1 Función RPC `create_organization(name, ...)` transaccional que crea la org y la membresía admin. Criterio: si falla una inserción, no queda nada a medias.
- [ ] 1.2 Integrar la creación en el registro. Criterio: tras registrarse, el usuario llega a `/dashboard/[orgId]`.

## 2. Selección
- [ ] 2.1 Redirección post-login según número de organizaciones. Criterio: 1 org → directo; N orgs → selector.
- [ ] 2.2 Página `/dashboard/organizations`. Criterio: lista solo las orgs del usuario (RLS).
- [ ] 2.3 `hooks/useOrganization.ts`. Criterio: `orgId` disponible en `/dashboard/[orgId]`.

## 3. Verificación
- [ ] 3.1 Dos usuarios no ven las orgs del otro. Criterio: probado en localhost.
