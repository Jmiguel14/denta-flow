## Por qué
El consultorio necesita cobrar tratamientos, registrar pagos y ver lo facturado frente a lo cobrado.

## Qué cambia
- Catálogo de servicios por org (`services_catalog`).
- Factura con servicios (JSONB), descuento y total, numerada por organización.
- Pagos parciales o totales con validación de saldo.
- Reportes financiero, de citas y de pacientes (`reports/`).

## Fuera de alcance
- Facturación electrónica fiscal.
- Conciliación bancaria.
