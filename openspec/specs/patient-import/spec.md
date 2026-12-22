# patient-import Specification

## Purpose

Permite que el consultorio cargue sus pacientes desde un archivo CSV por sí mismo, con vista previa, validación, detección de duplicados y posibilidad de deshacer la carga.

## Requirements

### Requirement: Documento de identidad del paciente
El sistema MUST registrar para cada paciente un tipo de documento: cédula, pasaporte o sin documento. Cédula y pasaporte MUST tener número; sin documento MUST NOT tener número. Una cédula MUST validarse con el algoritmo ecuatoriano, incluido el dígito verificador. Un pasaporte MUST tener entre 5 y 20 caracteres alfanuméricos.

#### Scenario: Cédula válida
- **WHEN** el usuario registra un paciente con cédula "1710034065"
- **THEN** el sistema acepta el documento

#### Scenario: Dígito verificador incorrecto
- **WHEN** el usuario registra un paciente con cédula "1710034066"
- **THEN** el sistema rechaza el documento indicando que la cédula no es válida

#### Scenario: Pasaporte
- **WHEN** el usuario registra un paciente con tipo pasaporte y número "AB123456"
- **THEN** el sistema acepta el documento sin validar dígito verificador

#### Scenario: Sin documento
- **WHEN** el usuario registra un paciente con tipo sin documento
- **THEN** el sistema acepta el paciente sin número de documento

### Requirement: Plantilla descargable
El sistema MUST ofrecer una plantilla CSV con columnas fijas: nombres, apellidos, tipo de documento (cedula, pasaporte o sin_documento), número de documento, teléfono, correo, fecha de nacimiento, ciudad, alergias y notas médicas. La fecha de nacimiento MUST usar el formato DD/MM/AAAA.

#### Scenario: Descarga de plantilla
- **WHEN** un usuario con permiso de editar pacientes pulsa "Descargar plantilla"
- **THEN** el sistema entrega un archivo CSV con la fila de encabezados y una fila de ejemplo

### Requirement: Límites del archivo
El sistema MUST rechazar archivos de más de 1 MB o con más de 500 filas de datos, sin procesar ninguna fila.

#### Scenario: Archivo demasiado grande
- **WHEN** el usuario sube un archivo de 2 MB
- **THEN** el sistema muestra el límite y no genera vista previa

### Requirement: Vista previa antes de guardar
El sistema MUST mostrar una vista previa con el número de filas válidas, el número de filas con error y, para cada fila con error, su número de línea y el motivo. La vista previa MUST NOT crear pacientes.

#### Scenario: Archivo con errores
- **WHEN** el usuario sube un archivo con 10 filas válidas y 2 filas con error
- **THEN** la vista previa indica 10 filas válidas, 2 con error y el número de línea y motivo de cada una

### Requirement: Validación de filas
El sistema MUST rechazar una fila si falta nombre o apellido, si una cédula no cumple sus reglas o un pasaporte no tiene entre 5 y 20 caracteres alfanuméricos, si la fecha de nacimiento no es válida en formato DD/MM/AAAA, si el correo no tiene formato válido, o si el teléfono no tiene formato ecuatoriano válido cuando se informa.

#### Scenario: Fecha en formato incorrecto
- **WHEN** una fila tiene fecha de nacimiento "2026-03-01"
- **THEN** la fila aparece con error de formato de fecha y no se importa

#### Scenario: Cédula con provincia inválida
- **WHEN** una fila tiene cédula que empieza con "25"
- **THEN** la fila aparece con error de cédula y no se importa

#### Scenario: Pasaporte o sin documento
- **WHEN** una fila tiene tipo pasaporte con número "AB123456" o tipo sin documento
- **THEN** la fila se importa sin validar dígito verificador

### Requirement: Detección de duplicados
El sistema MUST marcar como posible duplicado una fila cuyo documento coincida con un paciente existente de la misma organización. También MUST marcar como posible duplicado una fila cuyo teléfono coincida con un paciente existente, sin omitirla. Un duplicado por documento MUST NOT importarse sin confirmación explícita del usuario. Una fila sin documento no se compara por documento.

#### Scenario: Documento ya registrado
- **WHEN** una fila tiene la cédula de un paciente existente en el consultorio
- **THEN** la vista previa la marca como posible duplicado y la omite por defecto

#### Scenario: Teléfono compartido
- **WHEN** una fila tiene el teléfono de otro paciente pero un documento distinto
- **THEN** la vista previa la marca como posible duplicado y permite importarla

### Requirement: Importación en lote con identificador
El sistema MUST registrar cada importación confirmada como un lote con identificador, fecha, usuario y número de pacientes creados. Todos los pacientes creados MUST quedar asociados a ese lote.

#### Scenario: Confirmación de importación
- **WHEN** el usuario confirma una vista previa con 10 filas válidas
- **THEN** el sistema crea 10 pacientes asociados a un lote nuevo y muestra el número de pacientes creados

### Requirement: Reversión de un lote
El sistema MUST permitir deshacer un lote solo a quien tenga permiso de editar pacientes. Deshacer un lote MUST eliminar los pacientes que siguen asociados a él, y MUST NOT eliminar pacientes que hayan sido editados o que tengan citas, facturas o historial posteriores a la importación.

#### Scenario: Deshacer lote sin cambios posteriores
- **WHEN** el usuario deshace un lote de 10 pacientes sin cambios posteriores
- **THEN** los 10 pacientes se eliminan y el lote queda marcado como revertido

#### Scenario: Paciente editado después de importar
- **WHEN** el usuario deshace un lote y uno de sus pacientes ya tiene una cita o una factura
- **THEN** ese paciente no se elimina y el sistema informa cuántos pacientes se conservaron

### Requirement: Permisos
El sistema MUST restringir la importación y la reversión a usuarios con permiso de editar pacientes en la organización. Un usuario sin ese permiso MUST NOT ver la opción de importar.

#### Scenario: Usuario sin permiso
- **WHEN** un usuario sin permiso de editar pacientes abre la página de importación
- **THEN** el sistema muestra que no tiene permiso y no permite subir archivos

### Requirement: Aislamiento por organización
Toda vista previa, lote y paciente importado MUST pertenecer a una sola organización. Un usuario MUST NOT ver ni deshacer lotes de otra organización.

#### Scenario: Lote de otra organización
- **WHEN** un usuario intenta deshacer un lote que pertenece a otra organización
- **THEN** el sistema responde que el lote no existe

### Requirement: Auditoría
El sistema MUST registrar en la auditoría la importación confirmada, cada paciente creado y la reversión del lote.

#### Scenario: Registro de importación
- **WHEN** se confirma una importación de 10 pacientes
- **THEN** la auditoría registra el lote y los 10 pacientes creados con el usuario que los importó
