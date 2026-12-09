## 1. Formato
- [ ] 1.1 Confirmar columnas del CSV con el usuario. Criterio: plantilla documentada.

## 2. Script
- [ ] 2.1 Leer CSV y validar filas con Zod. Criterio: filas inválidas se listan sin detener la carga.
- [ ] 2.2 Deduplicar pacientes por email o teléfono dentro de la org. Criterio: no crea duplicados.
- [ ] 2.3 Insertar en lotes con service role. Criterio: la carga es idempotente al repetirla.

## 3. Verificación
- [ ] 3.1 Ejecutar con un CSV de prueba en un proyecto de desarrollo. Criterio: conteos coinciden con el archivo.
