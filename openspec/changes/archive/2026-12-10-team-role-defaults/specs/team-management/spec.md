## ADDED Requirements

### Requirement: Permisos por defecto según rol
El formulario de invitación MUST precargar las casillas de permisos según el rol elegido. El admin MUST poder modificarlas antes de enviar. Las banderas MUST seguir siendo independientes del rol en la base de datos y en las políticas RLS.

#### Scenario: Invitar como asistente
- **WHEN** un admin elige el rol `assistant`
- **THEN** la casilla "Editar pacientes" aparece marcada y "Ver finanzas" y "Administrar usuarios" desmarcadas

#### Scenario: Invitar como administrador
- **WHEN** un admin elige el rol `admin`
- **THEN** las tres casillas aparecen marcadas

#### Scenario: Ajuste manual
- **WHEN** el admin marca "Ver finanzas" para un asistente y envía la invitación
- **THEN** el miembro se guarda con `can_view_financial = true` y el rol `assistant`
