## ADDED Requirements

### Requirement: Primeros pasos en el panel
El panel MUST mostrar una lista de primeros pasos mientras el consultorio no tenga pacientes o citas: cargar pacientes (importando o agregando uno) y crear la primera cita. Cada paso MUST marcarse cuando se cumple y la lista MUST desaparecer cuando todos los pasos visibles están hechos. La plantilla de importación vive en la pantalla de importación y no es un paso propio.

#### Scenario: Consultorio recién creado
- **WHEN** un dueño abre el panel de un consultorio sin pacientes
- **THEN** ve la lista de primeros pasos con los dos pasos pendientes

#### Scenario: Paso completado
- **WHEN** el consultorio tiene su primer paciente
- **THEN** el paso "Carga tus pacientes" aparece marcado

### Requirement: Usuarios sin permiso de edición
Los primeros pasos que requieren permiso de edición MUST ocultarse a miembros sin ese permiso.

#### Scenario: Miembro de solo lectura
- **WHEN** un miembro sin `can_edit_patients` abre el panel
- **THEN** no ve el paso de cargar pacientes

### Requirement: Mensaje hacia la demo
Desde cualquier aviso de límite o de plan superior, el enlace MUST abrir WhatsApp con un mensaje que incluya el nombre del consultorio y el plan que le interesa.

#### Scenario: Pedir demo desde el aviso de límite
- **WHEN** el dueño pulsa "Pedir demo" en el aviso de límite de "Consultorio Demo"
- **THEN** WhatsApp abre con el mensaje "Hola, quiero una demo de DentaFlow para Consultorio Demo"
