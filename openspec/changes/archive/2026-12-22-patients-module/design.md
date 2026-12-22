# Design

## Context

El módulo de pacientes usa Next.js 16 (App Router), Supabase Auth con RLS por organización y la tabla `patients`. Cada página y acción necesita saber la membresía del usuario en la organización activa (`organization_users`: permisos `can_edit_patients`, `can_manage_users`, `can_view_financial`). Ver proposal.md - Por qué para la motivación.

Restricciones que dieron forma al diseño:
- La organización del consultorio usa `us-east-1` tanto en Supabase como en Vercel. Cada llamada a Supabase desde Vercel pesa unos 170–200 ms de ida y vuelta, así que el número de consultas por petición domina el tiempo de respuesta.
- Los nombres de pacientes en Ecuador llevan tildes y se escriben con mayúsculas mezcladas. La búsqueda debe encontrar "Pérez" al escribir "perez".

## Goals / Non-Goals

**Goals:**
- Búsqueda por nombre o teléfono, sin distinguir mayúsculas ni tildes, que responda al escribir sin botón.
- Costo fijo de la página de pacientes bajo 300 ms de TTFB en Vercel con 511 pacientes, incluso sin término de búsqueda.
- Cada acción y endpoint verifica membresía antes de leer o escribir datos.

**Non-Goals:**
- Búsqueda de texto completo con stemming del español (no aporta para nombres propios).
- Odontograma y expediente clínico con firma electrónica (fuera de alcance según proposal.md).
- Cambiar las políticas RLS: la seguridad de datos sigue en la base, no en el código de la aplicación.

## Decisions

### 1. Búsqueda sobre una columna normalizada `search_text`

La tabla tiene una columna generada `search_text` = `patient_search_normalize(first_name || ' ' || last_name || ' ' || phone)`. La función usa `extensions.unaccent` y `lower`, y es inmutable para poder usarla en una columna generada. Un índice GIN con `pg_trgm` cubre la columna.

- Cada término del usuario se busca con `ilike '%término%'` sobre `search_text`, y todos los términos deben coincidir (máximo 5 términos).
- Los términos se normalizan igual que la columna (`searchTerms` en `lib/patients/queries.ts`) y se quitan los caracteres comodín de `ilike`.
- Alternativa descartada: `ilike` sobre cada columna. No ignora tildes y obliga a repetir la lógica en cada campo.
- Alternativa descartada: `tsvector` en español. Stemming y stopwords no sirven para nombres propios y no encuentra coincidencias parciales como "per".

Medido en Supabase con 511 pacientes: 0,7–1 ms de ejecución para "perez" con `LIMIT 20`.

### 2. Búsqueda automática con estado en la URL

`components/patients/PatientSearch.tsx` aplica un debounce de 300 ms y actualiza `?q=` con `router.replace` y `scroll: false`. Al cambiar el término se elimina `page`. El formulario sigue funcionando con Enter.

- Motivo: la URL conserva la búsqueda al recargar y al compartir el enlace, y el servidor renderiza la lista sin JavaScript de cliente para los datos.
- Alternativa descartada: buscar en el cliente con TanStack Query. Obliga a cargar la lista completa o a duplicar la lógica de normalización en el navegador.

### 3. Encabezado según la búsqueda

El subtítulo usa el total filtrado solo cuando hay término. Sin término muestra el total del consultorio. Motivo: con el total filtrado, una búsqueda de "perez" hacía parecer que el consultorio tenía 31 pacientes en lugar de 511.

### 4. Membresía en una sola consulta por petición

`getMembership(orgId)` está envuelta en `cache()` de React, así que el layout y la página comparten el resultado. Lee la identidad con `supabase.auth.getClaims()` (verifica el JWT localmente) en lugar de `getUser()` (llamada de red a Auth) y consulta `organization_users` con el nombre de la organización embebido.

Resultado medido en Vercel (TTFB de la lista sin término, tres consultas): 178, 182 y 207 ms. Antes de estos cambios eran 540–600 ms, con cinco llamadas secuenciales a Supabase.

Alternativa descartada: cachear el resultado entre peticiones. Riesgo de que un cambio de permisos tarde en aplicarse; con `cache()` solo dura una petición.

### 5. Respuestas de error según el tipo de operación

- Endpoints en `app/api/[orgId]/patients`: sin membresía responden `403` sin datos. Un `orgId` que no es UUID responde `404`.
- Acciones de servidor de edición e importación: sin `can_edit_patients` devuelven `{ ok: false, error: FORBIDDEN_EDIT }`. No devuelven HTTP 403 porque son Server Actions y no endpoints HTTP.
- Las páginas de edición redirigen o muestran aviso según corresponda.

Esto difiere del texto literal de la spec ("responde 403") en la parte de edición. Lo dejo registrado aquí para que quede claro en la verificación.

## Risks / Trade-offs

- **`getClaims` no revoca sesiones de inmediato.** Un JWT válido sigue siendo aceptado hasta que expira aunque el usuario haya cerrado sesión en otro lugar. → Mitigación: el proxy (`proxy.ts`) sigue llamando a `getUser()` para refrescar la sesión en cada navegación; la página de pacientes sigue protegida por RLS en la base.
- **Búsqueda `ilike` con `%` al inicio no usa el índice btree.** → Mitigación: el índice GIN trigram sí cubre `ilike '%…%'`; con 511 pacientes el planificador también puede usar un escaneo secuencial sin problema. Revisar si el consultorio pasa de unos miles de pacientes.
- **Columna generada `search_text` se recalcula en cada insert y update.** Si cambia la normalización, hay que recrear la columna. → Mitigación: la función está en una migración versionada (010).
- **El TTFB depende de la región.** Medido con Supabase y Vercel en `us-east-1`. Si cambian de región, hay que volver a medir.
- **Tres consultas por petición de la lista** (membresía, lista y conteo). Dos de ellas podrían fusionarse con una función SQL más adelante si el costo vuelve a crecer.

## Migration Plan

1. Migración 010 (`010_patient_search.sql`): crea extensiones, función de normalización, columna `search_text` e índice. Ya aplicada por el usuario en Supabase.
2. Seed de rendimiento `supabase/seed/perf_pacientes_500.sql` para probar con volumen. Limpieza: `delete from public.patients where email like '%@perf.test';`.
3. Despliegue en Vercel y medición de TTFB. Hecho.

Rollback: volver a `getUser()` en `getMembership` y a `ilike` sobre `first_name`/`last_name`/`phone` en `listPatients`. La columna `search_text` puede quedarse sin usar.
