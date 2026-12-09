## ADDED Requirements

### Requirement: Secretos fuera del repositorio
`.env.local` MUST estar excluido de Git, y la clave `SUPABASE_SERVICE_ROLE_KEY` MUST NOT exponerse al navegador.

#### Scenario: Revisión del repositorio
- **WHEN** se revisa `git status` tras el primer commit
- **THEN** `.env.local` no aparece como archivo versionado

### Requirement: Build de producción
El proyecto MUST compilar sin errores con `npm run build` antes de cada despliegue.

#### Scenario: Build exitoso
- **WHEN** se ejecuta `npm run build`
- **THEN** termina con código 0

### Requirement: Variables de entorno en producción
El entorno de producción en Vercel MUST definir `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` y `NEXT_PUBLIC_APP_URL`.

#### Scenario: Página de login en producción
- **WHEN** se abre la URL de producción
- **THEN** carga `/auth/login` sin errores de configuración de Supabase
