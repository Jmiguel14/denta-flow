## ADDED Requirements

### Requirement: Invitación de miembros
Un miembro con `can_manage_users` MUST poder invitar por email a una persona con rol (`dentist`, `assistant`, `admin`) y permisos específicos. La invitación se registra en `organization_invitations` y se envía con el correo de Supabase Auth.

#### Scenario: Invitación de asistente
- **WHEN** un admin invita a un email nuevo con rol `assistant`
- **THEN** se guarda la invitación pendiente y llega un correo con el enlace de acceso

#### Scenario: Email ya registrado
- **WHEN** un admin invita a un email que ya tiene cuenta
- **THEN** no se envía correo, la invitación queda pendiente y aparece al iniciar sesión

#### Scenario: Reinvitación
- **WHEN** un admin vuelve a invitar a un email con invitación pendiente
- **THEN** la invitación se actualiza en lugar de duplicarse

### Requirement: Aceptación de invitación
Al entrar al dashboard, el sistema MUST convertir las invitaciones pendientes del email del usuario en membresías con los permisos asignados, sin crear duplicados.

#### Scenario: Aceptación
- **WHEN** el invitado inicia sesión por primera vez desde el enlace del correo
- **THEN** se crea su fila en `organization_users` con los permisos asignados y la invitación queda aceptada

#### Scenario: Repetir el acceso
- **WHEN** el usuario vuelve a entrar después de aceptar
- **THEN** no se crean membresías adicionales

### Requirement: Permisos administrados solo por admin
Solo un miembro con `can_manage_users = true` MUST poder cambiar permisos, retirar miembros o cancelar invitaciones. El dueño del consultorio MUST NOT perder sus permisos ni ser retirado.

#### Scenario: Asistente intenta cambiar permisos
- **WHEN** un asistente intenta modificar `can_view_financial` de otro miembro
- **THEN** la operación se rechaza y no cambia nada

#### Scenario: Intento de retirar al dueño
- **WHEN** un admin intenta retirar al dueño del consultorio
- **THEN** el sistema rechaza la operación

### Requirement: Retiro inmediato de acceso
Al retirar un miembro, MUST perder acceso a los datos de la organización en la siguiente consulta.

#### Scenario: Miembro retirado
- **WHEN** un admin retira a un miembro
- **THEN** sus consultas a datos de la organización devuelven cero filas

### Requirement: Contraseña del invitado nuevo
Un invitado nuevo MUST definir una contraseña después de abrir el enlace de invitación, antes de continuar al dashboard. Quien ya tenía cuenta no debe ver este paso.

#### Scenario: Invitado nuevo
- **WHEN** un invitado nuevo abre el enlace del correo
- **THEN** la app le pide crear una contraseña y después lo lleva al dashboard

#### Scenario: Invitado con cuenta existente
- **WHEN** la persona ya tiene cuenta y acepta la invitación
- **THEN** no se le pide contraseña nueva

### Requirement: Enlace abierto con otra cuenta activa
Si el navegador tiene una sesión de otra cuenta al abrir el enlace de invitación, la app MUST NOT cambiar de cuenta sin confirmación del usuario.

#### Scenario: Sesión de otra cuenta
- **WHEN** el usuario abre una invitación para `b@x.com` con sesión abierta de `a@x.com`
- **THEN** la app muestra ambas cuentas y pide elegir: entrar con la invitada (cierra la sesión actual) o seguir con la actual, dejando la invitación pendiente

#### Scenario: Misma cuenta
- **WHEN** el email de la sesión actual coincide con el de la invitación
- **THEN** la app continúa sin preguntar

### Requirement: Contraseña pendiente bloquea el dashboard
Una cuenta creada por invitación MUST NOT acceder al dashboard hasta definir su contraseña. Si abre el enlace de nuevo sin haberla definido, MUST volver a la pantalla de contraseña; si ya la definió, MUST NOT pedirla otra vez.

#### Scenario: Invitado que no definió contraseña
- **WHEN** el invitado sale de la pantalla de contraseña y entra a `/dashboard`
- **THEN** la app lo redirige a `/auth/set-password`

#### Scenario: Enlace reabierto con contraseña ya definida
- **WHEN** el invitado que ya definió su contraseña abre el enlace de invitación otra vez
- **THEN** la app lo lleva directo al dashboard sin pedir contraseña

#### Scenario: Cuenta sin invitación
- **WHEN** un usuario que no fue invitado entra al dashboard
- **THEN** no se le pide contraseña adicional
