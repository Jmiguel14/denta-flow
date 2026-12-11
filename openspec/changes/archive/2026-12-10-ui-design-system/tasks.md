## 1. Base visual
- [x] 1.1 Tokens en `app/globals.css` (colores, radios, sombras, tipografía) y estados semánticos. Criterio: un solo lugar para cambiar la paleta.
- [x] 1.2 Tema claro, oscuro y sistema con selector y preferencia guardada. Criterio: el cambio aplica sin recargar y no parpadea al cargar.
- [x] 1.3 `lang="es"` en el documento. Criterio: el atributo `lang` del `html` es `es`.

## 2. Componentes base
- [x] 2.1 Instalar shadcn/ui con Radix para Tailwind v4 y agregar Button, Input, Select, Textarea, Field, Card, Badge. Criterio: cada uno tiene hover, foco visible, deshabilitado y transición.
- [x] 2.2 Dialog, Sheet, Tabs, Toast, EmptyState y Skeleton. Criterio: accesibles por teclado y con foco atrapado cuando están abiertos.

## 3. Shell responsivo
- [x] 3.1 Barra lateral en escritorio y barra inferior en móvil con las secciones del consultorio. Criterio: sin desbordes horizontales a 375 px.
- [x] 3.2 Encabezado con botón de regreso en páginas de detalle y cambio de consultorio. Criterio: todos los enlaces son alcanzables en móvil.

## 4. Pantallas existentes
- [x] 4.1 Login, registro, selector de consultorios y set-password con los componentes base. Criterio: mismos flujos y validaciones.
- [x] 4.2 Equipo y pacientes: tarjetas en móvil y tablas en escritorio. Criterio: sin scroll horizontal en móvil.

## 5. Verificación
- [x] 5.1 Revisión en 375 px y 1280 px en tema claro y oscuro. Criterio: sin errores de contraste visibles.
- [x] 5.2 `npm run lint`, `tsc` y `npm run build` sin errores. Criterio: sin errores.

## 6. Estados asíncronos
- [x] 6.1 Botones de envío deshabilitados y con texto de progreso mientras la acción está en curso (invitaciones, equipo, cerrar sesión). Criterio: no se pueden enviar dos veces.
- [x] 6.2 Avisos de éxito o error tras invitar, guardar permisos, retirar miembros, cancelar invitaciones, tratamientos, notas y sesiones. Criterio: el usuario ve el resultado sin recargar manualmente.
- [x] 6.3 `npm run lint`, `tsc` y `npm run build` sin errores tras los cambios. Criterio: sin errores.
