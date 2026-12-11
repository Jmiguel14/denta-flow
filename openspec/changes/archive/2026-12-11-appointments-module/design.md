# Diseño: módulo de citas

## Zona horaria
- Las fechas y horas de pared (día y hora que elige el usuario) se interpretan en `CLINIC_TZ = 'America/Guayaquil'` (`lib/appointments/time.ts`), no en la zona del navegador ni del servidor.
- Se guardan como `timestamptz` en la base de datos. La conversión usa `Intl.DateTimeFormat` y dos pasadas, lo que mantiene correcto el cálculo de hora local.
- Ecuador no tiene horario de verano, pero se usa la zona IANA completa para que el código siga siendo válido si cambia la configuración.

## Solapamientos
- La validación la hace la base de datos con la restricción `appointments_no_overlap` (exclusión `gist` sobre `tstzrange`). Así una carrera entre dos usuarios no puede guardar dos citas en el mismo horario.
- La aplicación traduce el error `23P01` al mensaje "Ya hay una cita que se cruza con ese horario" y no guarda.

## Permisos
- Cualquier miembro de la organización puede crear, editar y cambiar el estado de una cita. Esto sigue las políticas RLS de `002_rls_policies.sql`.
- No se usa `can_edit_patients` en las acciones. Es una decisión consciente para esta fase; puede revisarse más adelante.

## Estructura de la interfaz
- La agenda usa parámetros de URL (`?view=day|week&date=YYYY-MM-DD`). Así cada vista es compartible y los botones de navegación no necesitan estado en el cliente.
- Las acciones de servidor (`app/dashboard/[orgId]/appointments/actions.ts`) redirigen al terminar en las altas y ediciones, y devuelven un aviso en el registro de la cita.
- Los formularios usan `useActionState` con `SubmitButton`, igual que los demás módulos, para mostrar errores sin perder lo escrito.

## Estados y registro clínico
- Estados: `scheduled`, `confirmed`, `completed`, `cancelled`, `no_show`.
- El registro (procedimiento realizado y notas del odontólogo) se guarda desde el detalle de la cita. Marcar "completada", "no asistió" o "cancelada" usa el mismo botón de envío con el campo `status`.

## Fuera de alcance
- Envío de recordatorios. La tabla `appointment_reminders` existe, pero esta fase no envía nada.
