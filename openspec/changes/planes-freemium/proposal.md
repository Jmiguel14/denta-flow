# Proposal

## Why

La landing ofrecerá empezar gratis e importar pacientes sin ayuda, y pedir demo para planes superiores. Hoy todas las organizaciones tienen las mismas capacidades y no hay forma de limitar el plan gratis ni de registrar qué plan tiene cada consultorio. Sin pasarela de pago, el cambio de plan lo hace el operador después de la demo.

## What Changes

- Tabla `plans` con dos planes iniciales: `freemium` (límites) y `a_medida` (sin límites, contratado por demo).
- Cada organización tiene un plan. Las nuevas nacen en `freemium`.
- Límites aplicados en la base de datos, no solo en la interfaz: pacientes activos por consultorio y miembros del equipo. La importación se rechaza completa si el archivo supera el límite.
- Aviso de uso en la lista de pacientes ("86 de 100 pacientes") y mensaje al llegar al límite con enlace a la demo por WhatsApp.
- Lista de primeros pasos en el panel para consultorios nuevos: plantilla, importar pacientes, primera cita.
- El operador cambia el plan de una organización con una función de base de datos que solo ejecutan cuentas de plataforma.

**Límites del plan freemium:** 100 pacientes y 2 miembros. Agenda, facturación y reportes sin límite.

## Capabilities

### New Capabilities
- `plan-limits`: definición de planes, plan por organización, límites en base de datos y aviso de uso.
- `plan-onboarding`: primeros pasos para consultorios nuevos y mensaje de actualización hacia la demo.

### Modified Capabilities
<!-- Ninguna: la lógica de pacientes e importación se añade como restricción, sin cambiar requisitos existentes. -->

## Impact

- Base de datos: migración `011_plans.sql` con tablas `plans` y `platform_admins`, columnas en `organizations`, triggers de límite en `patients` y `organization_users`, y funciones `set_organization_plan` e `import_patients` actualizada.
- Código: `lib/plans/` (lectura del plan y uso), `app/dashboard/[orgId]/patients/` (aviso y bloqueo), `app/dashboard/[orgId]/page.tsx` (primeros pasos).
- Sin pasarela de pago ni cobro automático.

## Fuera de alcance

- Cobro, facturación de suscripciones y pasarela de pago.
- Panel administrativo web para cambiar planes (se hace con la función de base de datos).
- Planes intermedios con precio publicado.
- Límites por funcionalidad distintos de pacientes y miembros (agenda, facturación, reportes) en el plan freemium.
- Caducidad de la prueba o pérdida de datos al superar el límite: al superar el límite no se borra nada.
