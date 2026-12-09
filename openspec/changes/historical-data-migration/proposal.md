## Por qué
El consultorio tiene pacientes y citas históricas que deben cargarse para que la agenda y el historial estén completos desde el primer día.

## Qué cambia
- Script `scripts/migrate-data.ts` que lee CSV y carga pacientes, citas y pagos en una organización indicada.
- Validación previa y reporte de filas rechazadas.
- Deduplicación de pacientes por email o teléfono.

## Fuera de alcance
- Migración desde otros sistemas con formato propietario.
