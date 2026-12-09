## 1. Migración de esquema
- [x] 1.1 Crear `001_init_schema.sql` con tablas, claves, índices y checks de estado. Criterio: se ejecuta sin errores en proyecto vacío.
- [x] 1.2 Crear la función `is_org_member(org_id)` con `SECURITY DEFINER` (en 002). Criterio: la función devuelve true solo para miembros.
- [x] 1.3 Trigger de `patients.total_debt` a partir de facturas. Criterio: al registrar un pago, el saldo del paciente cambia.

## 2. RLS
- [x] 2.1 Crear `002_rls_policies.sql` con SELECT, INSERT, UPDATE y DELETE por organización. Criterio: RLS activo en las 12 tablas con políticas.
- [x] 2.2 Políticas financieras que exigen `can_view_financial` en facturas y pagos. Criterio: un asistente sin permiso no ve facturas.
- [x] 2.3 Prueba en Postgres 16 local: usuario de la org B no ve filas de la org A. Criterio: 0 filas en pacientes y facturas.

## 3. Tipos y documentación (usuario ejecuta en Supabase)
- [x] 3.1 Usuario aplica `001` y luego `002` en su proyecto de Supabase. Criterio: tablas visibles en Table Editor y RLS activo.
- [x] 3.2 Regenerar `types/database.ts` desde Supabase. Criterio: `npm run build` sin errores de tipos.
- [x] 3.3 Actualizar `SETUP.md` con el orden de migraciones. Criterio: reproducible por otro desarrollador.
