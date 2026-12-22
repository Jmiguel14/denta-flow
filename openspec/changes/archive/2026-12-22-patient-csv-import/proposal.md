# Proposal

## Why

Cada consultorio tiene sus pacientes en hojas de cálculo. Hoy la carga inicial la hacemos nosotros, lo que hace el piloto dependiente de nuestro tiempo y retrasa la activación. Un importador por CSV que el propio consultorio pueda usar, con vista previa y posibilidad de deshacer, permite empezar sin intervención y reduce el riesgo de datos sucios en el historial clínico.

## What Changes

- Los pacientes tienen un tipo de documento (cédula, pasaporte o sin documento) y, salvo en el caso sin documento, un número. La cédula se valida con el algoritmo ecuatoriano, incluido el dígito verificador.
- En la importación, una fila con cédula inválida se rechaza con su motivo. Las filas con pasaporte o sin documento sí se importan.
- Plantilla CSV descargable con columnas fijas y formato de fechas DD/MM/AAAA.
- Flujo de importación en tres pasos: subir archivo, revisar vista previa con errores por fila y confirmar.
- Vista previa que muestra filas válidas, filas con error (con número de línea y motivo) y posibles duplicados por documento o teléfono.
- Solo se importan filas válidas. Las filas con error no se guardan.
- Cada importación tiene un identificador de lote. Quien tenga permiso de editar pacientes puede deshacer un lote completo mientras no haya cambios posteriores en esos pacientes.
- Límite de 500 filas por archivo y de 1 MB por archivo.

## Capabilities

### New Capabilities
- `patient-import`: importación masiva de pacientes desde CSV con vista previa, validación, detección de duplicados, registro de lotes y reversión.

### Modified Capabilities
<!-- Ninguna. El documento de identidad se agrega como dato del paciente sin cambiar los requisitos de patients-module. Ese cambio de formulario se validará al cerrar patients-module. -->

## Impact

- Base de datos, en dos migraciones:
  - `008_patient_document.sql`: columnas `document_type` y `document_number` en `patients`, con índice único parcial por organización.
  - `009_patient_import.sql`: tabla `patient_import_batches`, columna `import_batch_id` en `patients` y funciones de importar y deshacer. Todas con RLS por organización.
- Código: campos de documento en el formulario de paciente; nueva ruta `app/dashboard/[orgId]/patients/import` y acciones de servidor para validar, confirmar y deshacer.
- Auditoría: el lote y cada paciente importado quedan registrados en `audit_log`.
- Dependencias: ninguna nueva prevista.

## Fuera de alcance

- Importar desde Excel (.xlsx) o desde otros sistemas.
- Importar historial clínico, citas o facturas. Solo datos de pacientes.
- Mapeo libre de columnas arbitrarias: la plantilla es fija.
- Asistencia de soporte para mapear archivos. Se indica en la documentación.
- Validar pasaportes más allá de su longitud y caracteres permitidos.
