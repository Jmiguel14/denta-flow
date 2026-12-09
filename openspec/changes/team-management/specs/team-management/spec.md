## ADDED Requirements

### Requirement: Invitación de miembros
Un admin MUST poder invitar por email a un miembro con rol (`dentist`, `assistant`, `admin`) y permisos específicos.

#### Scenario: Invitación de asistente
- **WHEN** un admin invita a un email con rol `assistant`
- **THEN** se envía la invitación y el usuario queda pendiente hasta aceptarla

#### Scenario: Aceptación
- **WHEN** el invitado acepta la invitación
- **THEN** se crea su fila en `organization_users` con los permisos asignados

### Requirement: Permisos administrados solo por admin
Solo un miembro con `can_manage_users = true` MUST poder cambiar permisos o retirar miembros.

#### Scenario: Asistente intenta cambiar permisos
- **WHEN** un asistente intenta modificar `can_view_financial` de otro miembro
- **THEN** la operación se rechaza con 403

### Requirement: Retiro inmediato de acceso
Al retirar un miembro, MUST perder acceso a los datos de la organización en la siguiente consulta.

#### Scenario: Miembro retirado
- **WHEN** un admin elimina a un miembro
- **THEN** sus consultas a datos de la organización devuelven cero filas
