## Por qué
Cada consultorio es un tenant. Tras el login, el usuario debe llegar a su consultorio (o elegir uno si tiene varios), y el registro debe crear la organización y la membresía de forma atómica.

## Qué cambia
- Al registrarse se crea la organización y el usuario queda como `admin` en `organization_users`, mediante una función RPC transaccional.
- Login: si tiene 1 organización redirige a `/dashboard/[orgId]`; si tiene varias, muestra `/dashboard/organizations`.
- `hooks/useOrganization.ts` expone la organización activa desde la URL.

## Fuera de alcance
- Sucursales con una vista consolidada del dueño (fase posterior).
