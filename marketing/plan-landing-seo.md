# Plan: landing y SEO de DentaFlow

Borrador para decidir juntos. Las decisiones abiertas están al final.

## 1. Punto de partida

- `app/page.tsx` redirige a `/dashboard`. No hay página pública: quien entra a la raíz cae en el login o en el panel.
- `app/layout.tsx` tiene metadatos mínimos (título "DentaFlow", descripción genérica). No hay `sitemap`, `robots`, imagen para redes ni datos estructurados.
- El idioma ya es `es`.
- Logo elegido: el diente con flecha, en dos versiones vectoriales en `brand/`:
  - `brand/dentaflow-icono.svg` (solo símbolo, para favicon y avatares).
  - `brand/dentaflow-logo.svg` (símbolo + "DentaFlow", para encabezado y pie).
- El video demo tiene guion en `demo/guion_demo.md` (3 minutos). Lo grabas tú; yo navego.

## 2. Objetivo de la landing

Un único objetivo: que un dentista o administrador de consultorio en Ecuador pida una demo. No vendemos por autoservicio todavía, porque la pasarela de pago está en pausa y no hay precios definidos.

Público principal: dueño o administrador de consultorio odontológico de 1 a 5 sillones. Público secundario: recepcionistas (interesados en la agenda).

## 3. Estructura de la página (`/`)

| Sección | Contenido | Notas |
|---|---|---|
| Encabezado | Logo, enlaces (Funciones, Demo, Ingresar) | Botón "Ingresar" lleva a `/auth/login`. |
| Hero | Titular, subtítulo, botón "Pide tu demo", video demo | Titular propuesto: "La agenda, los pacientes y las finanzas de tu consultorio en un solo lugar." |
| Problema | 3 dolores: citas que se solapan, historial en papel o en hojas de cálculo, saldos sin control | Texto corto, sin estadísticas que no podamos sostener. |
| Funciones | Agenda semanal y diaria, pacientes con última visita y saldo, facturas con pagos parciales, reportes, catálogo de servicios, importación desde CSV con vista previa y deshacer | Una captura por función. Capturas tomadas del consultorio demo. |
| Seguridad | Datos separados por consultorio, permisos por miembro, registro de cambios | Redacción sin prometer cumplimiento legal que aún no está revisado. |
| Demo | Formulario o botón de contacto | Ver decisión A. |
| Preguntas | Qué pasa con mis datos, cómo migro mis pacientes, cuánto cuesta, funciona en el celular | Precio: "a medida" hasta definir planes. |
| Pie | Logo, contacto, política de privacidad, términos | Las dos páginas legales son necesarias antes de publicar. |

Requisitos técnicos de la página: funciona en teléfono sin desplazamiento horizontal, carga sin JavaScript pesado (es una página estática), y el video no se carga hasta que se pulsa.

## 4. SEO técnico

- **Metadatos por página:** título y descripción propios en `/`, `/privacidad` y `/terminos`. Las páginas del panel llevan `noindex`.
- **Dominio propio:** la URL de Vercel (`denta-flow-ashy.vercel.app`) sirve para pruebas. Para posicionar necesitamos un dominio propio; el registro lo compras tú.
- **`app/sitemap.ts` y `app/robots.ts`:** sitemap con las páginas públicas; robots bloquea `/dashboard`, `/auth` y `/api`.
- **Imagen para redes (Open Graph):** 1200×630 px, con el logo y el titular. Se genera a partir del SVG.
- **Datos estructurados:** `SoftwareApplication` en JSON-LD, con nombre, descripción, categoría de aplicación de salud y oferta "a medida".
- **Rendimiento:** la landing es estática (se genera en build). Medir con la misma técnica que usamos en pacientes (TTFB en Vercel).
- **Idioma y región:** `lang="es"` ya está; contenido en español de Ecuador ("consultorio", "cédula", "USD").

### Palabras clave iniciales (a validar)

- software para consultorio odontológico
- sistema de gestión dental Ecuador
- agenda para dentistas
- control de pacientes odontología
- facturación para consultorio dental

Validarlas con una herramienta de búsqueda antes de escribir contenido específico.

### Advertencia sobre facturación

La facturación de DentaFlow crea facturas numeradas internas. **No son comprobantes electrónicos autorizados por el SRI.** La landing no debe decir "facturación electrónica" ni "cumple con el SRI" hasta que esa integración exista. Lo anoto como riesgo de publicidad engañosa y de cumplimiento.

## 5. Contenido y medición

- **Medición:** Vercel Analytics (revisar en su documentación si usa cookies antes de activarlo; buscamos algo que encaje con la postura de privacidad) y registro de clics en "Pide tu demo".
- **Blog:** no al inicio. Después de la landing, dos o tres artículos sobre agenda y cobranza en consultorios.
- **Redes:** fuera de alcance de este plan.

## 6. Pasos

1. Decidir las preguntas abiertas de abajo.
2. Construir la landing pública en `/` y mover la redirección al panel solo para usuarios con sesión.
3. Añadir `/privacidad` y `/terminos` (borradores; la revisión legal sigue pendiente).
4. Metadatos, `sitemap`, `robots`, imagen para redes y JSON-LD.
5. Verificar en Vercel: TTFB, Lighthouse en móvil, vista previa en Google (Search Console tras publicar en dominio propio).
6. Video demo embebido y captura de la demo.

## 7. Decisiones tomadas

- **Demo:** WhatsApp, número 0988185518 (formato internacional 593988185518).
- **Correo de contacto:** migueljurado74@gmail.com.
- **Dominio:** provisional `https://denta-flow-ashy.vercel.app`.
- **Precio:** "a medida". No se publican cifras.
- **Responsable legal:** Miguel Jurado, persona natural (sin RUC). Las páginas legales son borradores hasta revisión legal.
- **Objetivo de la landing:** que el usuario cree cuenta gratis e importe pacientes solo; la demo queda para planes superiores.
- **Changes de OpenSpec:** `landing-publica-seo` (landing, legales, SEO, marca) y `planes-freemium` (límites y primeros pasos). Pendiente de aprobación antes de implementar.

## 7b. Decisiones abiertas

**Límites del plan gratis:** propuesta de 100 pacientes y 2 miembros. Pendiente de confirmación en `planes-freemium`.

**Alcance del plan gratis:** agenda, facturación y reportes incluidos completos, o con límite. Pendiente en `planes-freemium`.

**Video demo:** formato y lugar (archivo en el repositorio menor de 25 MB, o YouTube sin listar).

**Formato de los logos en la landing:** logo con nombre en encabezado, icono solo en móvil.

### Decisiones anteriores (ya resueltas, se conservan como referencia)

**A. Cómo se pide la demo.**
- WhatsApp directo (sin backend; el número es tuyo).
- Formulario que guarda en una tabla `leads` de Supabase (requiere una migración que tú ejecutas).
- Correo `mailto:` (menos confiable en navegadores móviles).
- Recomendación: WhatsApp para arrancar; formulario cuando haya volumen.

**B. Dominio.** ¿Tienes uno en mente? Recomiendo `.ec` o `.com` corto.

**C. Precio en la landing.** ¿"A medida" hasta definir planes, o mostramos un precio de lanzamiento?

**D. Nombre legal y datos de contacto** para el pie y las páginas legales.

## 8. Fuera de este plan

- Pasarela de pago y planes de suscripción (en pausa).
- Revisión legal LOPDP y registros clínicos (pendiente con abogado).
- Verificación de marca "DentaFlow" en IEPI (pendiente).
