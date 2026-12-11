## Why
La interfaz es plana, sin estados de hover, foco ni transiciones, y mezcla temas claro y oscuro sin control. En móvil el encabezado no cabe y las tablas no se sienten nativas. Hacerlo antes de los módulos de citas y finanzas evita rehacer pacientes, equipo y los nuevos módulos.

## What Changes
- Tokens de color, radio, sombra y tipografía en `app/globals.css` con `@theme`, con estados semánticos (éxito, aviso, error).
- Tema claro, oscuro o sistema, con botón para cambiarlo y preferencia guardada en el navegador.
- Componentes base con Tailwind y Radix (vía shadcn/ui, código copiado al proyecto): Button, Input, Select, Textarea, Field, Card, Badge, Dialog, Sheet, Tabs, Toast, EmptyState, Skeleton.
- Shell responsivo: barra lateral en escritorio y barra inferior en móvil, con encabezado y botón de regreso en páginas de detalle.
- Listas en tarjetas en móvil y tablas en escritorio, con campos de 16 px o más y áreas táctiles de 44 px.
- `lang="es"` en el documento.
- Aplicar a login, registro, selector de consultorios, equipo y pacientes.

## Fuera de alcance
- Rediseño de la página de inicio pública.
- Animaciones complejas o transiciones entre páginas.
- Librerías de estilos completas (MUI, Chakra, Mantine).
