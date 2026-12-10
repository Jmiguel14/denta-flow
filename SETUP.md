# DentaFlow - Setup Guide

Sistema de gestión multi-tenant para consultorios odontológicos.

## Requisitos

- Node.js v20+ (ver .nvmrc)
- npm 10+
- Cuenta en Supabase

## Instalación Rápida

### 1. Verificar Node.js

```bash
nvm use  # Lee .nvmrc y usa v20
node --version  # Debe ser v20.x
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar Supabase

1. Ir a https://app.supabase.com
2. Crear nuevo proyecto
3. Ir a Settings → API
4. Copiar:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `Anon Key` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `Service Role Key` → `SUPABASE_SERVICE_ROLE_KEY`

5. Pegar en `.env.local`

### 4. Crear esquema de BD

Ejecutar las migraciones **en este orden** en Supabase Console → SQL Editor:

1. `supabase/migrations/001_init_schema.sql` (tablas, triggers, auditoría)
2. `supabase/migrations/002_rls_policies.sql` (funciones de permiso y RLS)
3. `supabase/migrations/003_create_organization.sql` (función `create_organization`)
4. `supabase/migrations/004_accept_invitations.sql` (función `accept_pending_invitations`)

Cada archivo se pega completo en el editor y se ejecuta con **Run**. No cambiar el orden: `002` depende de las tablas creadas en `001`.

Para las invitaciones de equipo y el registro, en **Authentication → URL Configuration**:

- **Site URL:** la URL de producción (`https://denta-flow-ashy.vercel.app`). Supabase la usa como destino de respaldo cuando una redirección no coincide con el allowlist, así que no debe quedar en localhost.
- **Redirect URLs** (agregar, sin borrar las existentes):
  - `http://localhost:3000/**`
  - `https://denta-flow-ashy.vercel.app/**`

Sin esto, el enlace del correo no vuelve a la app. En Vercel, la variable `NEXT_PUBLIC_APP_URL` debe valer la URL de producción para el ambiente Production. Cambios en variables `NEXT_PUBLIC_*` requieren un nuevo deploy.

Para verificar, en Table Editor deben aparecer 12 tablas con RLS activo (candado verde).

### 4b. Generar tipos TypeScript

Después de aplicar las migraciones, regenerar `types/database.ts`:

```bash
npx supabase login
npx supabase gen types typescript --project-id <PROJECT_REF> --schema public > types/database.ts
```

`<PROJECT_REF>` es el identificador de tu proyecto: la parte de la URL entre `https://` y `.supabase.co`.

### 5. Ejecutar dev

```bash
npm run dev
```

Visitar: http://localhost:3000

## Estructura del Proyecto

```
denta-flow/
├── app/                      # Next.js App Router
│   ├── auth/                 # Autenticación (login, register)
│   ├── dashboard/            # Dashboard principal
│   │   └── [orgId]/          # Dinámico por organización
│   │       ├── patients/     # Gestión de pacientes
│   │       ├── appointments/ # Gestión de citas
│   │       ├── invoices/     # Gestión de facturas
│   │       └── reports/      # Reportes
│   └── api/                  # API routes
│
├── components/               # Componentes React
│   ├── ui/                   # Componentes reutilizables (Button, Card, etc)
│   ├── forms/                # Formularios
│   ├── layout/               # Layout, Navbar, Sidebar
│   └── dashboard/            # Componentes del dashboard
│
├── lib/                      # Utilidades y configuración
│   ├── supabase/            # Clientes de Supabase (client.ts, server.ts)
│   └── ...
│
├── hooks/                    # Custom React hooks
│   ├── useAuth.ts
│   ├── useOrganization.ts
│   └── ...
│
├── types/                    # TypeScript types
│   └── database.ts           # Tipos generados de BD
│
├── supabase/                 # Configuración de Supabase
│   └── migrations/           # Migraciones SQL
│
└── .env.local               # Variables de entorno (nunca en git)
```

## Desarrollo

### Crear nuevo componente

```bash
# En components/ui/
touch components/ui/YourComponent.tsx
```

### Crear nuevo hook

```bash
# En hooks/
touch hooks/useYourHook.ts
```

### Crear nueva página

```bash
# En app/dashboard/[orgId]/
mkdir app/dashboard/\[orgId\]/your-feature
touch app/dashboard/\[orgId\]/your-feature/page.tsx
```

## Scripts

```bash
npm run dev      # Desarrollo
npm run build    # Build para producción
npm run start    # Ejecutar producción
npm run lint     # Lint con ESLint
```

## Próximos Pasos

1. ✅ Proyecto creado
2. ⏳ Crear BD en Supabase (SQL migrations)
3. ⏳ Implementar autenticación (login/register)
4. ⏳ Módulo de pacientes
5. ⏳ Módulo de citas
6. ⏳ Módulo financiero

## Troubleshooting

### "Module not found: Can't resolve '@supabase/supabase-js'"
```bash
npm install
```

### "Supabase URL not found"
Verificar que `.env.local` tiene `NEXT_PUBLIC_SUPABASE_URL`

### Port 3000 ya en uso
```bash
npm run dev -- -p 3001
```

## Documentación

Ver archivos en home directory:
- `arquitectura_sistema_dental.md` - Diseño completo
- `guia_implementacion_rapida.md` - Paso a paso
- `aclaraciones_tecnicas.md` - Dudas resueltas
- `opciones_nombres.md` - Branding

## Contacto

Para dudas sobre la arquitectura, consultar los documentos en el home directory.
