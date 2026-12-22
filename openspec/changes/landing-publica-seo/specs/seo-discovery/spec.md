## ADDED Requirements

### Requirement: Metadatos por página pública
Cada página pública (`/`, `/privacidad`, `/terminos`) MUST tener título, descripción, URL canónica en `https://denta-flow-ashy.vercel.app` e idioma `es`. Las páginas del panel y de acceso MUST declararse `noindex`.

#### Scenario: Página de privacidad
- **WHEN** se consulta el HTML de `/privacidad`
- **THEN** contiene su título propio, su descripción y su URL canónica

#### Scenario: Panel
- **WHEN** se consulta el HTML de `/dashboard`
- **THEN** contiene `noindex`

### Requirement: Sitemap y robots
El sistema MUST generar `/sitemap.xml` con las páginas públicas y `/robots.txt` que permita las públicas y bloquee `/dashboard`, `/auth` y `/api`.

#### Scenario: Sitemap
- **WHEN** se solicita `/sitemap.xml`
- **THEN** lista `/`, `/privacidad` y `/terminos` y no lista rutas del panel

### Requirement: Imagen para redes y datos estructurados
La landing MUST incluir una imagen Open Graph de 1200×630 px con el logo y el titular, y un bloque JSON-LD `SoftwareApplication` con nombre, descripción, idioma y categoría de aplicación de salud.

#### Scenario: Compartir el enlace
- **WHEN** el enlace se comparte en WhatsApp o en una red social
- **THEN** la vista previa muestra el logo, el titular y la descripción
