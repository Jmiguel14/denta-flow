## ADDED Requirements

### Requirement: Plan por organización
Cada organización MUST tener exactamente un plan activo. Las organizaciones nuevas MUST empezar en `freemium`. Un plan MUST definir un límite de pacientes activos y de miembros; `null` significa sin límite.

#### Scenario: Consultorio nuevo
- **WHEN** se crea una organización
- **THEN** su plan es `freemium`

### Requirement: Límite de pacientes en la base de datos
La base de datos MUST rechazar un alta de paciente cuando la organización ya alcanzó el límite de su plan, aunque la operación venga de la API o de una acción de servidor.

#### Scenario: Alta al límite
- **WHEN** un consultorio freemium con 100 pacientes intenta crear otro
- **THEN** la operación falla con el código `plan_limit_reached` y no se guarda ningún paciente

#### Scenario: Plan sin límite
- **WHEN** un consultorio con plan `a_medida` crea un paciente
- **THEN** la operación no se rechaza por límite

### Requirement: Importación completa o nada
La importación MUST comprobar antes de insertar que el total de pacientes del archivo, sumado a los existentes, no supera el límite. Si lo supera, MUST rechazar el archivo completo y mostrar cuántos pacientes faltan para el límite.

#### Scenario: Archivo de 30 pacientes con 80 existentes en freemium
- **WHEN** el consultorio intenta importar 30 pacientes válidos
- **THEN** la importación se rechaza, no queda ningún paciente nuevo y el mensaje indica que el límite permite 20

### Requirement: Límite de miembros
La base de datos MUST impedir agregar un miembro más allá del límite del plan, sea por invitación o por alta directa.

#### Scenario: Tercer miembro en freemium
- **WHEN** un consultorio freemium con 2 miembros acepta una invitación
- **THEN** la aceptación falla con `plan_limit_reached` y la invitación queda pendiente

### Requirement: Aviso de uso
La lista de pacientes MUST mostrar el uso frente al límite cuando el plan tiene límite ("86 de 100 pacientes"). Al llegar al límite, MUST mostrar el aviso y el enlace a la demo, y deshabilitar "Nuevo paciente" e "Importar".

#### Scenario: Consultorio al 100 %
- **WHEN** un usuario abre la lista con 100 pacientes en freemium
- **THEN** ve "100 de 100 pacientes", el enlace "Pedir demo" y los botones de alta e importación deshabilitados

### Requirement: Cambio de plan solo por cuentas de plataforma
Cambiar el plan de una organización MUST hacerse con la función `set_organization_plan`, que solo ejecutan cuentas listadas en `platform_admins`. Cada cambio MUST quedar registrado en auditoría con quién lo hizo y cuándo.

#### Scenario: Cuenta de consultorio intenta cambiar su plan
- **WHEN** el dueño de un consultorio llama a `set_organization_plan`
- **THEN** la función rechaza la operación y no cambia nada
