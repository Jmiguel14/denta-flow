## ADDED Requirements

### Requirement: Aislamiento por organización
Toda tabla de datos del consultorio MUST contener `organization_id` y MUST tener RLS activo con políticas que limiten el acceso a los miembros de esa organización.

#### Scenario: Usuario de otra organización
- **WHEN** un usuario que no es miembro de la organización A consulta pacientes de A
- **THEN** la base de datos devuelve cero filas

### Requirement: Membresía sin recursión
La verificación de membresía MUST hacerse con la función `is_org_member(org_id)` con `SECURITY DEFINER`, para que las políticas de `organization_users` no se consulten a sí mismas.

#### Scenario: Consulta de miembros
- **WHEN** un miembro consulta `organization_users` de su organización
- **THEN** la consulta responde sin error de recursión

### Requirement: Permisos financieros
Las facturas y los pagos MUST ser visibles y registrables solo para miembros con `can_view_financial = true`.

#### Scenario: Asistente sin permiso financiero
- **WHEN** un asistente sin `can_view_financial` consulta `invoices`
- **THEN** la base de datos devuelve cero filas

### Requirement: Número de factura por organización
`invoice_number` MUST ser único dentro de cada organización, no globalmente.

#### Scenario: Dos consultorios con la misma numeración
- **WHEN** las organizaciones A y B generan la factura `INV-2026-001`
- **THEN** ambas inserciones son válidas

### Requirement: Saldo del paciente derivado
`patients.total_debt` MUST actualizarse automáticamente a partir de facturas y pagos mediante trigger, sin edición manual.

#### Scenario: Pago parcial
- **WHEN** se registra un pago que cubre parte de una factura de 100
- **THEN** `total_debt` del paciente baja en el monto pagado

### Requirement: Orden de creación de tablas
`treatments` MUST crearse antes que `appointments` para que la clave foránea `treatment_id` sea válida en la migración.

#### Scenario: Ejecutar migración limpia
- **WHEN** se ejecuta `001_init_schema.sql` en un proyecto vacío
- **THEN** la migración termina sin errores de referencia
