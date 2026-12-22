# Tasks

## 1. Base de datos (migración 011)

- [x] 1.1 Crear tabla `plans` con `code`, `name`, `max_patients`, `max_members`, `active` y las filas `freemium` (100, 2) y `a_medida` (null, null). Criterio: `select * from plans` devuelve las dos filas.
- [x] 1.2 Añadir `plan_code` (default `freemium`), `plan_changed_at` y `plan_changed_by` a `organizations`. Criterio: las organizaciones existentes quedan en `freemium` sin errores.
- [x] 1.3 Crear tabla `platform_admins` con RLS que impide leerla a usuarios comunes. Criterio: un usuario normal no ve filas.
- [x] 1.4 Crear trigger `enforce_patient_limit` con bloqueo consultivo por organización y código `plan_limit_reached`. Criterio: alta número 101 en freemium falla y no inserta.
- [x] 1.5 Crear trigger `enforce_member_limit` sobre `organization_users`. Criterio: tercer miembro en freemium falla.
- [x] 1.6 Actualizar `import_patients` con la comprobación previa del total. Criterio: un archivo que excede el límite no inserta ninguna fila y el mensaje indica el disponible.
- [x] 1.7 Crear `set_organization_plan` con `security definer` y comprobación de `platform_admins`. Criterio: un dueño de consultorio recibe error al llamarla.
- [ ] 1.8 Consulta previa: contar organizaciones con más de 100 pacientes. Criterio: resultado registrado en la conversación antes de aplicar la migración.

## 2. Lectura del plan

- [x] 2.1 Crear `lib/plans/usage.ts` con una consulta por petición envuelta en `cache()`. Criterio: la lista de pacientes y el panel comparten una sola lectura.
- [x] 2.2 Mapear el error `plan_limit_reached` a un mensaje en español en las acciones de alta, edición e importación. Criterio: ningún error de límite muestra el texto técnico.

## 3. Interfaz de límites

- [x] 3.1 Mostrar "N de 100 pacientes" en la cabecera de la lista cuando el plan tiene límite. Criterio: el contador coincide con la base.
- [x] 3.2 Al llegar al límite, deshabilitar "Nuevo paciente" e "Importar" con el aviso y el enlace "Pedir demo". Criterio: los botones están deshabilitados con 100 pacientes.
- [x] 3.3 Añadir el aviso de límite de miembros en la página de equipo. Criterio: el botón de invitar queda deshabilitado con 2 miembros.

## 4. Primeros pasos

- [x] 4.1 Crear el componente de primeros pasos con tres pasos calculados desde datos existentes. Criterio: un consultorio nuevo ve los tres pasos pendientes.
- [x] 4.2 Ocultar el paso de importación a miembros sin `can_edit_patients`. Criterio: el miembro de solo lectura no lo ve.
- [x] 4.3 Ocultar la lista cuando los tres pasos están completos. Criterio: el consultorio demo no la muestra.

## 5. Demo por WhatsApp desde los avisos

- [x] 5.1 Construir el enlace de WhatsApp con el nombre del consultorio y el plan de interés. Criterio: el mensaje incluye el nombre del consultorio.

## 6. Verificación

- [x] 6.1 Probar el límite de pacientes en el consultorio demo (plan gratis, con más de 100 pacientes). Criterio: el alta falla con el mensaje correcto. Verificado por el usuario: las limitaciones funcionan en el demo.
- [x] 6.2 Probar importación de 30 pacientes con 80 existentes. Criterio: se rechaza completa y no queda ningún paciente nuevo. Verificado por el usuario.
- [x] 6.3 Probar que un miembro de solo lectura no puede cambiar el plan ni ver el paso de importación. Criterio: error de permiso y paso oculto. Verificado por el usuario.
- [x] 6.4 Ejecutar `npx tsc --noEmit`, `npm run lint` y `npm run build`. Criterio: los tres pasan.
- [x] 6.5 Medir el costo de los triggers con `EXPLAIN ANALYZE` sobre el consultorio demo. Criterio: el alta añade menos de 5 ms. Medido: conteo de pacientes 0,5 ms, lectura del plan 0,17 ms, alta rechazada por el límite 1,32 ms de promedio (10 intentos). El alta aceptada no se midió.
