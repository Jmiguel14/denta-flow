## ADDED Requirements

### Requirement: Registro con email y contraseña
El sistema MUST permitir registrarse con email, contraseña y nombre, usando Supabase Auth.

#### Scenario: Registro válido
- **WHEN** un visitante envía un formulario válido en `/auth/register`
- **THEN** se crea el usuario y se continúa con la creación del consultorio

#### Scenario: Email ya registrado
- **WHEN** el email ya existe
- **THEN** el formulario muestra un error sin revelar datos de la cuenta

### Requirement: Inicio y cierre de sesión
El sistema MUST iniciar sesión con credenciales válidas y MUST cerrar la sesión y limpiar las cookies al salir.

#### Scenario: Credenciales incorrectas
- **WHEN** el usuario envía una contraseña incorrecta
- **THEN** la página muestra un mensaje de error y no crea sesión

#### Scenario: Cierre de sesión
- **WHEN** el usuario pulsa cerrar sesión
- **THEN** las cookies de sesión se eliminan y se redirige a `/auth/login`

### Requirement: Rutas protegidas
`proxy.ts` MUST redirigir a `/auth/login` cualquier petición a `/dashboard/*` sin sesión válida.

#### Scenario: Acceso sin sesión
- **WHEN** un visitante sin sesión abre `/dashboard/[orgId]/patients`
- **THEN** es redirigido a `/auth/login`
