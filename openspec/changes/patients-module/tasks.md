## 1. Listado y búsqueda
- [ ] 1.1 Tabla paginada de pacientes de la org. Criterio: solo muestra la org activa.
- [ ] 1.2 Búsqueda por nombre o teléfono. Criterio: filtra con 500 registros en menos de 500 ms.

## 2. Alta y edición
- [ ] 2.1 Formulario con Zod. Criterio: rechaza datos inválidos y guarda con `organization_id`.
- [ ] 2.2 Edición con permiso `can_edit_patients`. Criterio: sin permiso devuelve 403.

## 3. Detalle, historial y tratamientos
- [ ] 3.1 Página de detalle con historial cronológico. Criterio: registra eventos con `created_by`.
- [ ] 3.2 Crear y actualizar planes de tratamiento. Criterio: el contador de sesiones se actualiza.

## 4. API
- [ ] 4.1 Endpoints `GET`/`POST` que validan membresía. Criterio: usuario ajeno recibe 403.
