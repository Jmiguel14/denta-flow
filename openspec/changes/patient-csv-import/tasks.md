# Tasks

## 1. Base de datos

- [x] 1.1 Crear `supabase/migrations/008_patient_document.sql` con las columnas `document_type` (cedula, pasaporte o sin_documento) y `document_number` en `patients`, una restricción que impide número con sin documento, y el índice único parcial por organización para cédula y pasaporte. Criterio: la migración corre sin errores sobre datos existentes.
- [x] 1.2 Crear `supabase/migrations/009_patient_import.sql` con la tabla `patient_import_batches` (id, organización, usuario, fecha, nombre de archivo, filas creadas, estado, fecha y usuario de reversión) con RLS por organización usando `can_edit_patients_org`. Criterio: un usuario de otra organización no puede leer ni modificar lotes.
- [x] 1.3 En la misma migración 008, añadir `import_batch_id` a `patients` con clave foránea a `patient_import_batches` y `on delete set null`. Criterio: borrar un lote no borra pacientes.
- [x] 1.4 En la migración 008, crear la función `import_patients` con `security invoker` que inserta lote y pacientes en una transacción. Criterio: si una fila falla, no queda ningún paciente ni lote.
- [x] 1.5 En la migración 008, crear la función `revert_patient_import` con las tres condiciones de la decisión 6 de design.md. Criterio: pacientes editados, con citas, facturas, tratamientos o notas se conservan y se cuentan.

## 2. Reglas de validación

- [x] 2.1 Crear `lib/patients/document.ts` con la validación de cédula (provincia, tercer dígito y dígito verificador de módulo 10) y de pasaporte (5 a 20 caracteres alfanuméricos). Criterio: pruebas unitarias que aceptan `1710034065` y rechazan `1710034066`, `2510034065` y un tercer dígito 6 o mayor.
- [x] 2.2 Crear `lib/patients/csv.ts` con un parser de CSV para campos entre comillas y saltos de línea dentro de comillas, con detección de coma o punto y coma. Criterio: pruebas con comillas, saltos de línea y separador punto y coma.
- [x] 2.3 Crear `lib/patients/import-schema.ts` que combine `patientSchema`, las reglas de documento, el teléfono ecuatoriano y la fecha DD/MM/AAAA. Criterio: pruebas unitarias con casos válidos e inválidos de cada regla.
- [x] 2.4 Implementar la validación de archivo: máximo 1 MB y 500 filas de datos. Criterio: un archivo de 501 filas se rechaza sin procesar ninguna.
- [x] 2.5 Implementar la detección de duplicados por documento (omitir por defecto) y por teléfono (solo marcar). Criterio: el resultado de la vista previa coincide con los datos de la base.

## 3. Formulario de paciente

- [x] 3.1 Añadir tipo de documento (cédula, pasaporte o sin documento) y número al formulario de alta y edición de paciente, usando `lib/patients/document.ts`. Criterio: un paciente con cédula inválida no se guarda y el mensaje indica el motivo.
- [x] 3.2 Validar al cerrar patients-module que los pacientes existentes sin documento siguen funcionando. Criterio: la lista y la ficha muestran pacientes sin documento sin error.

## 4. Acciones de servidor

- [x] 4.1 Crear la acción de vista previa, que valida sin guardar nada. Criterio: ninguna fila queda en la base después de una vista previa.
- [x] 4.2 Crear la acción de confirmación, que vuelve a validar el CSV y llama a `import_patients` solo con filas válidas. Criterio: una vista previa vieja no puede confirmarse con datos distintos.
- [x] 4.3 Crear la acción de reversión que llama a `revert_patient_import` y devuelve cuántos pacientes se eliminaron y cuántos se conservaron. Criterio: sin permiso de edición la acción falla.
- [x] 4.4 Registrar el lote y los pacientes en la auditoría, verificando que el trigger de `audit_patients` cubre las inserciones de la importación. Criterio: la auditoría muestra el usuario de cada paciente importado.

## 5. Interfaz de importación

- [x] 5.1 Crear `app/dashboard/[orgId]/patients/import/page.tsx` con permiso de edición en el servidor y mensaje de falta de permiso para los demás. Criterio: un usuario sin permiso no ve el formulario.
- [x] 5.2 Añadir el botón "Descargar plantilla" con columnas fijas y una fila de ejemplo. Criterio: la plantilla abre correctamente en Excel y Google Sheets.
- [x] 5.3 Crear el formulario de subida y la vista previa con filas válidas, filas con error (número de línea y motivo) y posibles duplicados. Criterio: la vista previa se puede leer en teléfono sin desplazamiento horizontal.
- [x] 5.4 Crear la pantalla de confirmación con el resumen y el enlace al lote. Criterio: después de confirmar, el usuario ve cuántos pacientes se crearon.
- [x] 5.5 Crear la lista de lotes con la opción de deshacer y su confirmación. Criterio: la confirmación muestra cuántos pacientes se eliminarán antes de hacerlo.
- [x] 5.6 Añadir la entrada "Importar" en la página de pacientes, visible solo con permiso de edición. Criterio: el enlace lleva a la página nueva.

## 6. Verificación

- [ ] 6.1 Probar en localhost con un archivo de 10 filas válidas, 2 con error y 1 duplicado por documento. Criterio: se importan 10 pacientes y se omite el duplicado.
- [ ] 6.2 Probar la reversión de un lote con un paciente editado después de importar. Criterio: ese paciente se conserva.
- [ ] 6.3 Probar con un usuario sin permiso de edición, en una segunda organización y con RLS activo. Criterio: no puede subir, confirmar ni deshacer.
- [x] 6.4 Correr `npx tsc --noEmit`, `npm run lint` y `npm run build`. Criterio: los tres pasan sin errores.
