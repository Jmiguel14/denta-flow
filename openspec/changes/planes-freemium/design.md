# Design

## Context

Las organizaciones viven en `organizations`, con miembros en `organization_users` y pacientes en `patients`. La importación (`import_patients`, migración 009) inserta en una sola transacción. La alta de paciente y la aceptación de invitaciones pasan por RLS. Ver proposal.md - Why.

Restricciones:
- No hay pasarela de pago. El cambio de plan es manual y lo hace el operador después de la demo.
- Los límites deben cumplirse aunque alguien llame a la API directamente, así que la comprobación va en la base de datos.
- El operador no tiene RUC ni empresa: la función de cambio de plan es para una cuenta de plataforma, no para un rol de negocio.

## Goals / Non-Goals

**Goals:**
- Un límite que no se puede saltar desde el cliente ni desde la API.
- Mensajes claros al llegar al límite, con salida hacia la demo.
- Cambiar de plan sin desplegar código.

**Non-Goals:**
- Cobro, facturación y reintentos de pago.
- Expirar planes o bloquear consultorios por falta de pago.
- Límites por funcionalidad fuera de pacientes y miembros.

## Decisions

### 1. Tabla `plans` con límites, no constantes en código

`plans(code pk, name, max_patients int null, max_members int null, active bool)`. Filas iniciales: `freemium` (100, 2) y `a_medida` (null, null).
- Motivo: cambiar un límite o crear un plan nuevo es un `update`, sin desplegar.
- Alternativa descartada: constantes en `lib/plans/`. La base no las conocería y el trigger no podría aplicarlas.

### 2. Plan en `organizations.plan_code`

Columna `plan_code text not null default 'freemium' references plans(code)`, más `plan_changed_at` y `plan_changed_by`.
- Las organizaciones existentes pasan a `freemium` al aplicar la migración. Esto puede dejar a consultorios que ya superan 100 pacientes en un estado de límite alcanzado: se permite leer y editar, pero no crear más. Ver Risks.

### 3. Comprobación en triggers `BEFORE INSERT`

- `enforce_patient_limit` cuenta pacientes de la organización y compara con `max_patients` del plan. Si `max_patients` es null, no hace nada.
- `enforce_member_limit` hace lo mismo con `organization_users` y `max_members`.
- Ambos lanzan `raise exception 'plan_limit_reached' using errcode = 'P0001'` para que la aplicación lo distinga.
- Alternativa descartada: comprobar solo en la acción de servidor. Un cliente con la API podría saltarla.

### 4. Importación con comprobación previa

`import_patients` cuenta los pacientes existentes y compara con el total de filas válidas antes de insertar. Si excede, lanza `plan_limit_reached` con el número disponible en el mensaje. El trigger por fila sigue activo como última defensa.
- Motivo: un mensaje "faltan 20" es más útil que un fallo a mitad de inserción, y la transacción ya garantiza que no queda nada a medias.

### 5. Cambio de plan por función con `security definer`

`set_organization_plan(p_org uuid, p_plan text)` verifica `exists (select 1 from platform_admins where user_id = auth.uid())`, actualiza el plan y registra en `audit_log` (tabla existente de 001_init_schema). Ningún rol de consultorio tiene permiso de escritura sobre `plan_code`.
- La tabla `platform_admins` la llena el operador con SQL una sola vez.
- Alternativa descartada: campo editable desde el panel de equipo. Un dueño podría cambiar su propio plan.

### 6. Uso y avisos en el servidor

`lib/plans/usage.ts` devuelve `{ plan, patientsUsed, patientsLimit, membersUsed, membersLimit }` en una sola consulta por petición, envuelta en `cache()` como la membresía. La lista de pacientes y el panel leen de ahí.

### 7. Primeros pasos sin tabla nueva

El estado de cada paso se calcula con datos existentes: la plantilla siempre está disponible y no tiene estado; el paso de importación se completa si existe algún `patient_import_batches` de la organización; el de cita, si existe algún registro en `appointments`. No se guarda estado propio.
- Motivo: sin tabla de progreso, no hay nada que sincronizar ni que migrar.

## Risks / Trade-offs

- **Consultorios existentes por encima del límite nuevo** → Mitigación: la migración no borra pacientes. Quedan en estado "límite alcanzado": pueden editar y consultar, pero no crear ni importar hasta que el operador cambie el plan. Antes de aplicar, consultar cuántas organizaciones superan 100 pacientes.
- **Límites propuestos (100 pacientes, 2 miembros) sin validar** → Mitigación: están en una fila de la tabla `plans`; se cambian con un `update` sin desplegar. Pendiente de confirmación del usuario.
- **Triggers añaden una consulta por alta** → Mitigación: el conteo usa el índice de `organization_id`; con cientos de pacientes el costo es menor a 1 ms. Medir con el seed de 500 pacientes.
- **Carrera entre dos altas simultáneas al límite** → Mitigación: el trigger toma un bloqueo `pg_advisory_xact_lock` por organización antes de contar. Sin bloqueo, dos altas podrían pasar ambas.
- **Un cambio de plan manual olvidado** → Mitigación: `plan_changed_at` y auditoría muestran cuándo y quién.

## Migration Plan

1. Migración `011_plans.sql`: tablas, columnas, triggers, función de cambio de plan y actualización de `import_patients`. Aplicada por el usuario en Supabase.
2. Antes de aplicar: consulta de organizaciones con más de 100 pacientes. Decidir si se les da un plan `a_medida` antes.
3. Insertar al operador en `platform_admins` con su `user_id`.
4. Desplegar el código: aviso de uso, bloqueos y primeros pasos.
5. Verificar en el consultorio demo: al llegar a 100 pacientes, el alta falla con el mensaje correcto.

Rollback: `alter table organizations drop column plan_code` y eliminar triggers. La migración es aditiva, así que el código anterior sigue funcionando sin la columna.

## Open Questions

- **Números del plan gratis:** 100 pacientes y 2 miembros. Confirmados en la conversación; cambiarlos no requiere código.

## Decisiones cerradas

- **Alcance del plan gratis:** agenda, facturación y reportes sin límite. El único límite de freemium son pacientes y miembros.
