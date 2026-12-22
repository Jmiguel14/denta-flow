## 1. Listado y búsqueda
- [x] 1.1 Tabla paginada de pacientes de la org. Criterio: solo muestra la org activa.
- [x] 1.2 Búsqueda por nombre o teléfono, sin distinguir mayúsculas ni tildes, con búsqueda automática (debounce de 300 ms). Criterio: el filtro de búsqueda responde en menos de 500 ms. Medido: 0,7–1 ms de ejecución en la consulta con 511 pacientes.
- [x] 1.3 Reducir el costo fijo de la página de pacientes. Medido: ~540 ms de mediana por petición en producción local, sin depender del término de búsqueda (incluso sin resultados). Criterio: la página responde en menos de 300 ms con 511 pacientes. Medido en Vercel (TTFB de la lista sin término, 3 consultas): 178, 182 y 207 ms; mediana 182 ms.

## 2. Alta y edición
- [x] 2.1 Formulario con Zod. Criterio: rechaza datos inválidos y guarda con `organization_id`.
- [x] 2.2 Edición con permiso `can_edit_patients`. Criterio: sin permiso devuelve 403.

## 3. Detalle, historial y tratamientos
- [x] 3.1 Página de detalle con historial cronológico. Criterio: registra eventos con `created_by`.
- [x] 3.2 Crear y actualizar planes de tratamiento. Criterio: el contador de sesiones se actualiza.

## 4. API
- [x] 4.1 Endpoints `GET`/`POST` que validan membresía. Criterio: usuario ajeno recibe 403.
