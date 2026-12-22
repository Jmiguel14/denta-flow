# Tasks

## 1. Base compartida

- [x] 1.1 Crear `lib/site.ts` con `SITE_URL`, `SITE_NAME`, `WHATSAPP_URL`, `CONTACT_EMAIL` y `OPERATOR_NAME`. Criterio: ningún otro archivo escribe el dominio, el número ni el correo a mano.
- [x] 1.2 Crear `components/marketing/PublicShell.tsx` con encabezado (logo), pie (privacidad, términos, WhatsApp, correo). Criterio: se ve bien en teléfono sin desplazamiento horizontal.
- [x] 1.3 Verificar la variante oscura del logo en el tema oscuro y en el claro. Criterio: el nombre se lee en ambos temas.

## 2. Landing

- [x] 2.1 Reemplazar `app/page.tsx` por la landing estática: titular, descripción, dos llamadas a la acción y bloque de funciones. Criterio: sin sesión muestra la landing.
- [x] 2.2 Redirigir a `/dashboard` cuando hay sesión, con `getClaims()`. Criterio: con sesión, `/` lleva al panel sin mostrar la landing.
- [x] 2.3 Añadir el botón "Pedir demo" con el enlace de WhatsApp y el número visible. Criterio: el enlace abre WhatsApp con el mensaje prellenado.
- [x] 2.4 Añadir la sección de video con carga bajo demanda y un bloque "Video próximamente" mientras no exista el archivo. Criterio: la página no carga el video hasta pulsar.
- [x] 2.5 Añadir la sección de preguntas frecuentes: cómo empiezo, cómo importo pacientes, qué incluye el plan gratis, cómo contrato un plan (demo). Criterio: el precio dice "a medida" y no hay cifras.
- [x] 2.6 Revisar el texto contra la spec: sin precios numéricos, sin mención al SRI, sin cifras de clientes. Criterio: búsqueda en el archivo no encuentra "$", "SRI" ni "clientes".

## 3. Páginas legales

- [x] 3.1 Redactar `/privacidad` con responsable (Miguel Jurado, persona natural), datos, finalidad, encargado, derechos y contacto. Criterio: marcada como borrador hasta revisión legal.
- [x] 3.2 Redactar `/terminos` con plan freemium, límites, responsabilidad del consultorio y forma de contratar planes. Criterio: marcada como borrador hasta revisión legal.
- [x] 3.3 Enlazar privacidad y términos desde el pie de la landing y del acceso. Criterio: ambos enlaces llevan a páginas que cargan.

## 4. SEO

- [x] 4.1 Metadatos por página pública (`/`, `/privacidad`, `/terminos`) con título, descripción y canónica desde `SITE_URL`. Criterio: el HTML de cada página tiene su propio título y canónica.
- [x] 4.2 Añadir `noindex` a las páginas del panel y de acceso. Criterio: el HTML de `/dashboard` y `/auth/login` contiene `noindex`.
- [x] 4.3 Crear `app/sitemap.ts` con las tres páginas públicas. Criterio: `/sitemap.xml` no lista rutas del panel.
- [x] 4.4 Crear `app/robots.ts` que bloquee `/dashboard`, `/auth` y `/api`. Criterio: `/robots.txt` lo refleja.
- [x] 4.5 Generar `public/og.png` de 1200×630 con logo y titular, y enlazarlo en los metadatos. Criterio: el archivo mide exactamente 1200×630.
- [x] 4.6 Añadir JSON-LD `SoftwareApplication` en la landing. Criterio: la prueba de datos estructurados de Google no marca errores.

## 5. Marca

- [x] 5.1 Verificar que `app/icon.svg` aparece como favicon en la pestaña. Criterio: la pestaña muestra el icono en escritorio.
- [x] 5.2 Verificar el logo en barra lateral, encabezado móvil y acceso. Criterio: captura de cada pantalla revisada.

## 6. Verificación

- [x] 6.1 Ejecutar `npx tsc --noEmit`, `npm run lint` y `npm run build`. Criterio: los tres pasan.
- [ ] 6.2 Revisar la landing en teléfono (400 px) sin desplazamiento horizontal. Criterio: captura revisada.
- [ ] 6.3 Medir el TTFB de `/` en Vercel con la misma técnica de pacientes. Criterio: menos de 300 ms de mediana.
- [ ] 6.4 Probar el botón de WhatsApp en un teléfono real. Criterio: abre la conversación con el mensaje.
