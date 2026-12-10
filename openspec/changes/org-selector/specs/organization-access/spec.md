## ADDED Requirements

### Requirement: Creación atómica del consultorio
El sistema MUST crear la organización y la membresía `admin` en una sola transacción mediante la función RPC `create_organization`. El consultorio se crea en el primer acceso con sesión activa cuyo usuario no tenga consultorios, usando el nombre enviado en el registro.

#### Scenario: Fallo parcial
- **WHEN** falla la inserción de la membresía
- **THEN** no queda ninguna organización creada para ese intento

#### Scenario: Primer acceso tras confirmar el email
- **WHEN** el usuario confirma su email, inicia sesión y no tiene consultorios
- **THEN** se crea el consultorio con el nombre del registro y llega a `/dashboard/[orgId]`

### Requirement: Redirección según número de organizaciones
Al entrar a `/dashboard`, el sistema MUST redirigir a `/dashboard/[orgId]` si el usuario tiene una sola organización, y a `/dashboard/organizations` si tiene varias.

#### Scenario: Una organización
- **WHEN** el usuario tiene una organización y entra
- **THEN** llega directo a `/dashboard/[orgId]`

#### Scenario: Varias organizaciones
- **WHEN** el usuario tiene dos o más organizaciones
- **THEN** ve el selector en `/dashboard/organizations` con solo sus organizaciones

### Requirement: Creación de consultorios adicionales
Desde `/dashboard/organizations` el usuario MUST poder crear un consultorio nuevo con nombre único por usuario.

#### Scenario: Nombre repetido
- **WHEN** el usuario crea un consultorio con un nombre que ya tiene
- **THEN** el formulario muestra un error y no crea nada

### Requirement: Contexto de organización
Las páginas bajo `/dashboard/[orgId]` MUST verificar la membresía del usuario antes de renderizar y MUST redirigir al selector si no es miembro o si el identificador no es válido.

#### Scenario: orgId ajeno
- **WHEN** un usuario abre `/dashboard/[orgId]` de una organización a la que no pertenece
- **THEN** es redirigido a `/dashboard/organizations`
