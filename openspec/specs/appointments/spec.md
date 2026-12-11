# appointments Specification

## Purpose

Agenda de citas del consultorio: calendario semanal y diario, creación y edición con detección de solapamientos, estados de cita y registro de procedimiento. Los recordatorios quedan fuera de esta fase.

## Requirements

### Requirement: Calendario de citas
El sistema MUST mostrar las citas de la organización en vista semanal y diaria, con navegación entre fechas.

#### Scenario: Cambio de semana
- **WHEN** el usuario pulsa "siguiente"
- **THEN** el calendario muestra la semana siguiente con sus citas

### Requirement: Creación y edición de citas
El sistema MUST exigir paciente, fecha, hora y duración, y MUST rechazar citas que se solapen en el mismo horario dentro de la organización.

#### Scenario: Solapamiento
- **WHEN** el usuario crea una cita que se cruza con otra existente
- **THEN** el sistema muestra el conflicto y no guarda

### Requirement: Estados de cita
Una cita MUST tener uno de los estados `scheduled`, `confirmed`, `completed`, `cancelled` o `no_show`.

#### Scenario: Marcar completada
- **WHEN** el usuario marca una cita como completada
- **THEN** el estado cambia y se pueden registrar procedimiento y notas

### Requirement: Recordatorios fuera de alcance
La tabla `appointment_reminders` MUST existir, pero el sistema NO envía recordatorios en esta fase.

#### Scenario: Cita creada
- **WHEN** se crea una cita
- **THEN** no se envía ningún correo ni mensaje
