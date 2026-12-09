## Por qué
La agenda es el centro operativo del consultorio.

## Qué cambia
- Calendario semanal y diario en `app/dashboard/[orgId]/appointments`.
- Crear, editar y cambiar estado: `scheduled`, `confirmed`, `completed`, `cancelled`, `no_show`.
- Detección de solapamientos antes de guardar.

## Fuera de alcance
- Recordatorios por email o WhatsApp (la tabla queda creada, el envío es una fase posterior).
