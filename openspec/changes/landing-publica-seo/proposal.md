# Proposal

## Why

Hoy la raíz `/` redirige al panel y no hay ninguna página pública. Un consultorio que llega desde una búsqueda o una recomendación no tiene dónde entender qué es DentaFlow, empezar gratis ni pedir una demo. Sin páginas legales no podemos publicar la captación de usuarios con datos personales.

## What Changes

- Landing pública en `/` para visitantes sin sesión, con dos llamadas a la acción: **crear cuenta gratis** (plan freemium, ver `planes-freemium`) y **pedir demo por WhatsApp**.
- Páginas `/privacidad` y `/terminos` en español, redactadas para un operador persona natural (Miguel Jurado, sin RUC) y con contacto por WhatsApp y correo.
- Usuarios con sesión que entren a `/` van directo a `/dashboard`.
- SEO técnico: metadatos propios por página, `sitemap.ts`, `robots.ts` (excluye `/dashboard`, `/auth`, `/api`), imagen Open Graph 1200×630 y JSON-LD `SoftwareApplication`.
- Identidad de marca aplicada: icono como favicon (`app/icon.svg`), logo con nombre en la barra lateral y en las pantallas de acceso, icono solo en el encabezado móvil. Variante de texto clara para tema oscuro.
- Dominio provisional: `https://denta-flow-ashy.vercel.app`. Cambiarlo más adelante es un cambio de configuración, no de código.

## Capabilities

### New Capabilities
- `landing-page`: página pública de presentación con llamadas a la acción y redirección de usuarios con sesión.
- `legal-pages`: política de privacidad y términos de uso, enlazados desde el pie de la landing.
- `seo-discovery`: metadatos, sitemap, robots, imagen para redes y datos estructurados.
- `brand-identity`: uso del logo y del icono en favicon, encabezados y pantallas de acceso.

### Modified Capabilities
<!-- Ninguna: el panel y sus requisitos no cambian. -->

## Impact

- Código: `app/page.tsx`, nuevas rutas `app/(public)/privacidad`, `app/(public)/terminos`, `app/sitemap.ts`, `app/robots.ts`, `app/icon.svg`, `components/brand/BrandLogo.tsx`, `app/globals.css`.
- Activos: `public/brand/` (logo claro, logo oscuro, icono).
- Sin migraciones de base de datos.
- Dependencias: ninguna nueva.

## Fuera de alcance

- Formulario de captación guardado en base de datos (la demo se pide por WhatsApp).
- Precios publicados: la landing dice "a medida".
- Blog, redes sociales y anuncios pagados.
- Dominio propio y Google Search Console (se configuran al comprar el dominio).
- Revisión legal definitiva de las páginas de privacidad y términos (pendiente con abogado).
- Facturación electrónica SRI: la landing no la menciona.
