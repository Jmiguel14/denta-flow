# billing Specification

## Purpose

Facturación del consultorio: facturas con líneas de servicio, catálogo de servicios con precios, pagos parciales con control de sobrepago, numeración consecutiva por organización y reportes financieros. Acceso restringido a quien tiene permiso de finanzas.

## Requirements

### Requirement: Catálogo de servicios
Cada organización MUST mantener un catálogo de servicios con nombre único, precio y duración.

#### Scenario: Nombre duplicado
- **WHEN** el usuario crea un servicio con un nombre que ya existe en la organización
- **THEN** el sistema rechaza la operación

### Requirement: Facturas numeradas por organización
Las facturas MUST calcular subtotal, descuento y total, y MUST numerarse como `INV-AAAA-NNN` dentro de cada organización.

#### Scenario: Cálculo de total
- **WHEN** se agregan servicios por 100 con descuento de 10
- **THEN** el total es 90

### Requirement: Pagos con validación de saldo
Un pago MUST NOT superar el saldo pendiente de la factura, y el estado MUST derivarse de los pagos (`pending`, `partial`, `paid`).

#### Scenario: Pago mayor al saldo
- **WHEN** se intenta pagar más del saldo pendiente
- **THEN** el sistema rechaza el pago

### Requirement: Acceso financiero restringido
Ver facturas, registrar pagos y consultar reportes financieros MUST requerir `can_view_financial`.

#### Scenario: Asistente sin permiso
- **WHEN** un asistente sin `can_view_financial` abre el reporte financiero
- **THEN** recibe 403

### Requirement: Reportes
El sistema MUST ofrecer reportes de facturado vs. cobrado por mes, de citas por estado y de pacientes nuevos, con filtro por rango de fechas.

#### Scenario: Totales cuadrados
- **WHEN** se consulta el reporte de un mes
- **THEN** los totales coinciden con la suma de facturas y pagos de ese mes
