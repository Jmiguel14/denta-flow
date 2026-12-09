## Por qué
La app debe estar disponible en internet con sus variables de entorno de Supabase configuradas.

## Qué cambia
- Repositorio Git con `.env.local` excluido.
- Proyecto en Vercel con las variables `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` y `NEXT_PUBLIC_APP_URL`.
- Despliegue a producción.

## Fuera de alcance
- Dominio propio y entornos de staging.
- El usuario realiza el despliegue; este cambio define la verificación.
