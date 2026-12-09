## ADDED Requirements

### Requirement: Creación atómica del consultorio
Al registrarse, el sistema MUST crear la organización y la membresía `admin` en una sola transacción mediante la función RPC `create_organization`.

#### Scenario: Fallo parcial
- **WHEN** falla la inserción de la membresía
- **THEN** no queda ninguna organización creada para ese intento

### Requirement: Redirección según número de organizaciones
Tras iniciar sesión, el sistema MUST redirigir a `/dashboard/[orgId]` si el usuario tiene una sola organización, y a `/dashboard/organizations` si tiene varias.

#### Scenario: Una organización
- **WHEN** el usuario tiene una organización y entra
- **THEN** llega directo a `/dashboard/[orgId]`

#### Scenario: Varias organizaciones
- **WHEN** el usuario tiene dos o más organizaciones
- **THEN** ve el selector en `/dashboard/organizations` con solo sus organizaciones

### Requirement: Contexto de organización
Las páginas bajo `/dashboard/[orgId]` MUST obtener la organización activa desde la URL y rechazar el acceso si el usuario no es miembro.

#### Scenario: orgId ajeno
- **WHEN** un usuario abre `/dashboard/[orgId]` de una organización a la que no pertenece
- **THEN** recibe 403 o es redirigido al selector
