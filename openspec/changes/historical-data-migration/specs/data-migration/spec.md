## ADDED Requirements

### Requirement: Carga desde CSV
El script MUST leer un CSV y cargar pacientes, citas y pagos en la organización indicada por parámetro.

#### Scenario: Carga correcta
- **WHEN** se ejecuta el script con un CSV válido y un `orgId`
- **THEN** los conteos cargados coinciden con las filas del archivo

### Requirement: Validación sin detener la carga
Las filas inválidas MUST listarse en un reporte y MUST NOT detener la carga de las válidas.

#### Scenario: Fila con fecha inválida
- **WHEN** una fila tiene una fecha que no se puede interpretar
- **THEN** esa fila aparece en el reporte de rechazos y el resto se carga

### Requirement: Deduplicación e idempotencia
El script MUST NOT crear pacientes duplicados dentro de una organización, y repetir la carga MUST NOT duplicar registros.

#### Scenario: Segunda ejecución
- **WHEN** se ejecuta dos veces el mismo CSV
- **THEN** el número de pacientes no cambia
