## Por qué
El modelo de datos define cómo se aíslan los consultorios (multi-tenant). Sin el esquema y las políticas RLS, ningún módulo puede guardar datos de forma segura. El usuario ejecutará las migraciones en Supabase; este cambio define el SQL y los tipos.

## Qué cambia
- `supabase/migrations/001_init_schema.sql`: tablas `organizations`, `organization_users`, `patients`, `patient_history`, `treatments`, `appointments`, `appointment_reminders`, `services_catalog`, `invoices`, `payments`, `audit_log`.
- `supabase/migrations/002_rls_policies.sql`: RLS en todas las tablas, usando una función `SECURITY DEFINER` para evitar recursión en `organization_users`.
- `types/database.ts` regenerado desde el esquema real.
- Ajustes frente a la arquitectura original (requieren confirmación, ver `design` en specs):
  - `invoice_number` único por organización, no global.
  - Fechas con `timestamptz` (zona por defecto `America/Guayaquil`).
  - `treatments` se crea antes de `appointments` para que la FK sea válida.
  - `patients.total_debt` se mantiene con trigger en lugar de editarse a mano.

## Fuera de alcance
- Datos de prueba de producción.
- Pantallas de UI.
