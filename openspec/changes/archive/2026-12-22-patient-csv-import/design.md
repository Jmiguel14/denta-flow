# Design

## Context

Los pacientes se guardan en `public.patients` (migración 001) sin campo de documento. Se agregan `document_type` y `document_number` en la migración 007, separada de la importación: el formulario de paciente los usa aunque no exista el importador. La creación de pacientes ya cumple RLS con `can_edit_patients_org`, y la auditoría se escribe por trigger en `audit_patients`. Ver proposal.md para el motivo y el alcance.

## Goals / Non-Goals

**Goals:**
- Importar todo el lote o nada: cada confirmación es una sola transacción en Postgres.
- La vista previa y la importación usan las mismas reglas de validación, en el mismo código.
- Reversión segura: solo se eliminan pacientes sin cambios posteriores.

**Non-Goals:**
- Procesamiento en segundo plano o colas: 500 filas se procesan en una petición.
- Importar historial clínico, citas o facturas.
- Editar filas dentro de la vista previa: el usuario corrige el archivo y vuelve a subirlo.
- Validar el pasaporte más allá de longitud y caracteres.

## Decisions

**1. Parser CSV sin dependencia nueva.** Un parser propio de unas 60 líneas, con soporte para campos entre comillas y saltos de línea dentro de comillas, y detección de separador coma o punto y coma. Alternativa: `papaparse`. Se descarta por no añadir dependencia para un solo uso y porque el formato de la plantilla es fijo.

**2. Validación con Zod, reutilizando `patientSchema`.** Las reglas de `patientSchema` se aplican tal cual. Se añaden reglas de documento y de importación:
- Cédula (`document_type = cedula`): exactamente 10 dígitos; los dos primeros entre 01 y 24, o 30 (ecuatorianos en el exterior); el tercero menor que 6 (persona natural); y dígito verificador de módulo 10. Los nueve primeros dígitos se multiplican por 2, 1, 2, 1, 2, 1, 2, 1, 2; si un producto pasa de 9 se le resta 9; el verificador es `(10 - suma % 10) % 10` y debe coincidir con el décimo dígito.
- Pasaporte (`document_type = pasaporte`): de 5 a 20 caracteres alfanuméricos.
- Sin documento (`document_type = sin_documento`): no lleva número y no se valida.
- Política de importación: una cédula inválida rechaza la fila con su motivo; pasaporte o sin documento se importan.
- Teléfono ecuatoriano: 09 seguido de 8 dígitos, o +593 seguido de 9 dígitos.
- Fecha DD/MM/AAAA.

La validación de cédula vive en un módulo puro (`lib/patients/document.ts`) para que el formulario y el importador usen la misma regla. Alternativa: validar solo el formato. Se descarta porque el dígito verificador evita errores de tipeo que después son difíciles de encontrar.

**3. Vista previa sin estado en el servidor.** La vista previa solo valida; no guarda nada. Al confirmar, el cliente vuelve a enviar el CSV y el servidor lo valida otra vez. Así no hay filas guardadas en borradores ni se puede confirmar una vista previa vieja. Alternativa: guardar la vista previa en una tabla temporal. Se descarta por complejidad sin beneficio para 500 filas.

**4. Importación en una función SQL `import_patients` con `security invoker`.** Recibe la organización, el nombre del archivo y las filas válidas en JSON. Inserta el lote y los pacientes en una sola transacción, y RLS aplica como en cualquier escritura del usuario. Si una fila falla, nada se guarda. Alternativa: insertar fila por fila desde Next.js, que deja lotes a medias si la petición se corta.

**5. Duplicados.** Documento: índice único parcial por organización sobre (`document_type`, `document_number`) donde el tipo es cédula o pasaporte. Una restricción `check` impide que el tipo sin documento tenga número. Un duplicado por documento se omite por defecto. Teléfono: no tiene índice único porque las familias comparten teléfono; solo se marca como posible duplicado y el usuario decide.

**6. Reversión con `revert_patient_import`.** Un paciente se elimina solo si cumple tres condiciones: su `import_batch_id` es el del lote, `updated_at` no cambió desde la importación, y no tiene filas en citas, facturas, tratamientos ni notas. Los que no cumplen se conservan y se cuentan en la respuesta. Alternativa: marcar pacientes como archivados. Se descarta para esta fase porque el usuario pidió poder deshacer, no archivar.

**7. Permisos.** La página exige `can_edit_patients_org` en el servidor y la función SQL lo vuelve a comprobar por RLS. Ocultar la opción en la interfaz no basta.

## Risks / Trade-offs

- **[Cédulas reales que no pasan la validación]** → La fila se rechaza con su motivo y el consultorio corrige el archivo. Si la persona no tiene cédula válida, puede registrarse como pasaporte o sin documento. Hay que medir con los datos reales del piloto cuántas filas se rechazan.
- **[Archivo con separador incorrecto]** → La plantilla usa coma. El parser detecta punto y coma, pero si el archivo tiene otra estructura se rechaza con mensaje claro.
- **[Reversión después de muchos cambios]** → Cualquier edición bloquea la eliminación de ese paciente. Es intencional; el mensaje indica cuántos se conservaron.
- **[Datos clínicos en el CSV]** → El archivo pasa por la petición del usuario y no se guarda en storage. Solo se guardan las filas importadas.
- **[Cambio en patients-module]** → El formulario de paciente gana dos campos. Se validará al cerrar patients-module.

## Migration Plan

1. `008_patient_document.sql`: columnas `document_type` y `document_number`, y el índice único parcial. Sin lotes ni funciones, así que es reversible eliminando las columnas.
2. Desplegar el formulario de paciente con los campos de documento.
3. `009_patient_import.sql`: tabla `patient_import_batches` con RLS por organización, columna `import_batch_id` en `patients`, y funciones `import_patients` y `revert_patient_import`.
4. Desplegar la página de importación y las acciones de servidor.
5. Rollback: eliminar la página y las funciones. La tabla y las columnas pueden quedarse sin efecto si no hay lotes; si hay lotes, no se borran sin revisión manual.

## Open Questions

- Ninguna que cambie specs, enfoque o tareas. Queda medir con datos del piloto cuántas cédulas se rechazan.
