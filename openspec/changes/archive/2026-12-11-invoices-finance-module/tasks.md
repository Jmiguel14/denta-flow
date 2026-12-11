## 1. Catálogo
- [x] 1.1 CRUD de servicios con precio y duración. Criterio: nombre único por org.

## 2. Facturas
- [x] 2.1 Formulario de factura con servicios. Criterio: calcula subtotal, descuento y total.
- [x] 2.2 Numeración `INV-AAAA-NNN` por org. Criterio: no hay duplicados dentro de la org.
- [x] 2.3 Listado con estado (pending, partial, paid). Criterio: el estado sale de los pagos.

## 3. Pagos
- [x] 3.1 Registrar pago. Criterio: no permite pagar más que el saldo.
- [x] 3.2 Solo usuarios con `can_view_financial` ven y registran pagos. Criterio: asistente sin permiso recibe 403.

## 4. Reportes
- [x] 4.1 Reporte facturado vs. cobrado por mes. Criterio: coincide con la suma de facturas y pagos en SQL.
- [x] 4.2 Reporte de citas por estado y de pacientes nuevos. Criterio: filtros por rango de fechas.
