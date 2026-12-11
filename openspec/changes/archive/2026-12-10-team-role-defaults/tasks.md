## 1. Valores por defecto
- [x] 1.1 Definir la matriz de roles en `lib/roles/defaults.ts`. Criterio: admin con las tres banderas; dentist y assistant solo con "Editar pacientes".
- [x] 1.2 Componente de invitación que precarga las casillas al cambiar el rol. Criterio: el admin puede desmarcar cualquier casilla antes de enviar.

## 2. Verificación
- [x] 2.1 `npm run lint`, `tsc` y `npm run build` sin errores. Criterio: sin errores.
- [x] 2.2 Prueba manual: invitar como odontólogo y asistente, revisar las casillas precargadas y los permisos guardados. Criterio: coinciden con la matriz.
