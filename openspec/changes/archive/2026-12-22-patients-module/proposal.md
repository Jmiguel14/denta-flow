## Por qué
El registro de pacientes es la base para citas, tratamientos y facturación.

## Qué cambia
- Listado con búsqueda y paginación en `app/dashboard/[orgId]/patients`.
- Alta y edición con validación Zod (datos personales, contacto, seguro, alergias).
- Detalle con historial (`patient_history`) y tratamientos (`treatments`: diagnóstico, plan, sesiones).
- Endpoints en `app/api/[orgId]/patients/route.ts` que verifican membresía antes de responder.

## Fuera de alcance
- Odontograma.
- Expediente clínico con firma electrónica.
