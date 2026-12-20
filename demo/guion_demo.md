# Guion del video demo: DentaFlow

Duración objetivo: 3 minutos. Datos: "Consultorio Demo" (seed `supabase/seed/demo_consultorio.sql`). Todos los pacientes son ficticios.

Ajusta el viewport a 1280×800 antes de grabar. Empieza en "Inicio" con sesión iniciada.

| Tiempo | Pantalla (URL) | Qué se ve | Subtítulo sugerido |
|---|---|---|---|
| 0:00 | `/dashboard/<orgId>` (Inicio) | Accesos rápidos a Pacientes y Equipo. El menú lateral muestra Citas y Finanzas. | "DentaFlow: la agenda, los pacientes y las finanzas del consultorio en un solo lugar." |
| 0:15 | `/patients` | 8 pacientes con última visita y saldo pendiente. Sofía Andrade debe $50, Luis Mora $60 y María Vélez $180. | "Cada paciente muestra su última visita y su saldo, sin hojas de cálculo." |
| 0:35 | `/appointments` (botón "Hoy") | Vista semanal de lunes a domingo. Las citas del día aparecen en la columna del viernes 11. | "Agenda semanal y diaria. Las citas que se solapan se bloquean." |
| 1:00 | `/appointments` (nueva cita) | Crear una cita con paciente, fecha, hora y duración. | "Agendar toma menos de un minuto." |
| 1:20 | `/invoices` | Lista de facturas numeradas INV-2026-001 a 006, con estado Pagada, Parcial o Pendiente. | "Facturas numeradas por consultorio, con estado de pago." |
| 1:35 | `/invoices/new` | Escribir "Limpieza" y elegir el servicio: el precio se llena solo desde el catálogo. | "Al elegir un servicio del catálogo, el precio se llena solo." |
| 1:55 | `/invoices/<id>` (INV-2026-002, Luis Mora) | Factura con descuento, pago parcial de $50 y saldo de $60. | "Pagos parciales con saldo en tiempo real." |
| 2:10 | Mismo detalle: intentar pagar más del saldo | Mensaje de error y el pago no se registra. | "No se puede cobrar más de lo que se debe." |
| 2:25 | `/invoices/reports` | Facturado $580 y cobrado $290 en el periodo, por mes. Citas por estado y pacientes nuevos. | "Reportes de lo facturado, lo cobrado y la actividad del consultorio." |
| 2:45 | `/invoices/services` | Catálogo de servicios con precios y duración. | "Catálogo de precios que alimenta las facturas." |
| 2:55 | Cierre | Logo y llamada a la acción. | "Pide tu demo." |

## Notas de grabación

- Pantalla limpia: cierra pestañas y notificaciones antes de empezar.
- Si grabas más de una vez, las citas y facturas nuevas se acumulan en el consultorio demo. Si quieres empezar de cero, dímelo y preparo un script de limpieza para ese consultorio.
- El paso de sobrepago (2:10) registra un pago que el sistema rechaza, así que no deja datos. Compruébalo antes de grabar.
