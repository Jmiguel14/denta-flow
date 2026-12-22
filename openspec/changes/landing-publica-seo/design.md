# Design

## Context

La app es Next.js 16 con App Router. `proxy.ts` refresca la sesión de Supabase y protege `/dashboard`. `app/page.tsx` redirige a `/dashboard`. No hay rutas públicas ni metadatos por página. Ver proposal.md - Why para la motivación.

Restricciones:
- El operador no tiene RUC: el responsable de datos en las páginas legales es Miguel Jurado, persona natural.
- El dominio es el de Vercel (`denta-flow-ashy.vercel.app`) hasta comprar uno propio. Todas las URLs absolutas (canónica, sitemap, Open Graph) deben salir de una sola constante para cambiarlo en un lugar.
- No hay pasarela de pago ni formulario en base de datos: la captación es WhatsApp y correo.

## Goals / Non-Goals

**Goals:**
- Landing estática, rápida y legible en teléfono, con las dos llamadas a la acción.
- Páginas legales redactadas en español de Ecuador, con el responsable identificado.
- Metadatos, sitemap, robots, Open Graph y JSON-LD desde una sola fuente de configuración.

**Non-Goals:**
- Formulario de contacto o base de leads (ver proposal.md - Fuera de alcance).
- Internacionalización: solo español.
- Rediseño del panel más allá de la marca.

## Decisions

### 1. Constante del sitio en `lib/site.ts`

Un solo archivo exporta `SITE_URL`, `SITE_NAME`, `WHATSAPP_URL` (`https://wa.me/593988185518?text=...`), `CONTACT_EMAIL`, `OPERATOR_NAME`. Sitemap, robots, metadatos y páginas legales lo leen de ahí.
- Alternativa descartada: variables de entorno en Vercel. Obliga a configurar un despliegue más y no sirve para el texto legal.

### 2. Rutas públicas sin grupo nuevo

`app/page.tsx` pasa a ser la landing. `app/privacidad/page.tsx` y `app/terminos/page.tsx` son rutas hermanas. Un componente `components/marketing/PublicShell.tsx` pone encabezado con logo, pie con enlaces legales y contacto.
- Alternativa descartada: grupo de rutas `(public)`. Útil si hubiera varias secciones; aquí solo hay tres páginas.

### 3. Redirección de usuarios con sesión en el proxy

`proxy.ts` incluye `/` en su matcher y redirige a `/dashboard` cuando hay usuario. La landing no lee cookies, así que se prerenderiza como página estática.
- Cambio respecto al borrador: la comprobación se hizo en el proxy, no en la página. Leer la sesión en la página la volvía dinámica y el build fallaba al prerenderizar.

### 4. Demo por WhatsApp sin backend

El botón es un enlace `https://wa.me/593988185518?text=Hola%2C%20quiero%20una%20demo%20de%20DentaFlow`. El número se escribe también como texto. El prefijo 593 es el de Ecuador sin el cero inicial del número local.

### 5. Video demo cargado bajo demanda

El video se guarda en `public/video/demo.mp4` si es menor de 25 MB (límite práctico para Vercel sin CDN dedicado), o se enlaza desde YouTube sin listar. La landing muestra una miniatura y carga el `<video>` solo al pulsar. Hasta que el video exista, se muestra un bloque "Video próximamente" sin romper el diseño.
- Decisión pendiente para el usuario: formato y lugar del video (ver Open Questions).

### 6. Imagen Open Graph con `opengraph-image.tsx`

`app/opengraph-image.tsx` genera un PNG de 1200×630 con `ImageResponse` a partir de `public/brand/logo.svg` y el titular.
- Cambio respecto al borrador: no hace falta un PNG a mano. Si cambia el logo o el texto, la imagen se actualiza sola en el siguiente build.

### 7. Marca en la aplicación

`components/brand/BrandLogo.tsx` renderiza dos `<img>` (logo claro y oscuro). La visibilidad se resuelve en `app/globals.css` según `data-theme` y `prefers-color-scheme`, como los tokens de tema. `app/icon.svg` es el favicon; `app/favicon.ico` se conserva como respaldo para navegadores antiguos.
- Ya aplicado en el código de trabajo; esta change lo formaliza.

### 8. Robots y noindex

`app/robots.ts` bloquea `/dashboard`, `/auth` y `/api`. Las páginas del panel y de acceso exportan `robots: { index: false }` en sus metadatos, además de bloquearse en robots (ambas capas, porque robots no impide que una URL se indexe si otro sitio la enlaza).

## Risks / Trade-offs

- **Textos legales redactados sin revisión de abogado** → Mitigación: las páginas indican la fecha de última actualización y se marcan como "borrador de revisión" hasta que haya revisión legal. El tema queda en la lista de pendientes.
- **Dominio de Vercel en URLs canónicas** → Mitigación: `SITE_URL` en un solo lugar; al comprar dominio, cambiar la constante y el dominio en Vercel.
- **Video pesado en el teléfono** → Mitigación: carga bajo demanda y `preload="none"`.
- **Imagen Open Graph desactualizada si cambia el logo** → Mitigación: el PNG se regenera a mano; se documenta el paso en tasks.md.

## Migration Plan

1. Crear `lib/site.ts` y los componentes de marca y de página pública.
2. Reemplazar `app/page.tsx` y añadir rutas legales.
3. Añadir `sitemap.ts`, `robots.ts`, metadatos, JSON-LD y `public/og.png`.
4. Verificar en localhost y en Vercel tras desplegar.

Rollback: restaurar la redirección de `app/page.tsx` a `/dashboard`. Las rutas nuevas quedan sin enlazar.

## Open Questions

- **Video demo:** ¿se sube el archivo `.mp4` al repositorio (menos de 25 MB) o se publica en YouTube sin listar? Lo decide el usuario al entregar el video; la landing funciona sin él.
