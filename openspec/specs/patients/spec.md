# patients Specification

## Purpose

TBD - created by archiving change patients-module. Update Purpose after archive.

## Requirements

### Requirement: Listado y búsqueda de pacientes
El sistema MUST listar los pacientes de la organización activa con paginación y búsqueda por nombre o teléfono.

#### Scenario: Búsqueda por nombre
- **WHEN** el usuario escribe parte de un nombre
- **THEN** la lista muestra solo los pacientes que coinciden en la organización activa

### Requirement: Alta y edición de pacientes
El sistema MUST validar los datos del paciente con Zod y guardarlos con `organization_id`. La edición MUST requerir `can_edit_patients`.

#### Scenario: Datos inválidos
- **WHEN** el usuario envía un paciente sin nombre
- **THEN** el formulario muestra el error y no guarda

#### Scenario: Edición sin permiso
- **WHEN** un miembro sin `can_edit_patients` intenta editar
- **THEN** la operación se rechaza con 403

### Requirement: Historial y tratamientos
El detalle del paciente MUST mostrar su historial cronológico y sus planes de tratamiento, y MUST registrar quién creó cada evento.

#### Scenario: Nuevo evento en el historial
- **WHEN** un miembro registra una nota
- **THEN** aparece en el historial con `created_by` y fecha

### Requirement: API protegida por membresía
Los endpoints de `app/api/[orgId]/patients` MUST verificar la membresía antes de responder y MUST leer `params` de forma asíncrona (Next 16).

#### Scenario: Usuario ajeno llama al endpoint
- **WHEN** un usuario que no pertenece a `orgId` hace GET
- **THEN** responde 403 sin datos
