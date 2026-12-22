## ADDED Requirements

### Requirement: Política de privacidad
El sistema MUST publicar una política de privacidad en `/privacidad` que identifique al responsable (Miguel Jurado, persona natural sin RUC), los datos que se recogen (cuenta, datos de pacientes que cargan los consultorios), la finalidad, el encargado de tratamiento, los derechos de acceso, rectificación, eliminación y oposición, y el contacto para ejercerlos.

#### Scenario: Visitante abre la política
- **WHEN** un visitante abre `/privacidad`
- **THEN** ve la política con la fecha de última actualización y el contacto por correo y WhatsApp

### Requirement: Términos de uso
El sistema MUST publicar los términos de uso en `/terminos` que incluyan el plan freemium, sus límites, la responsabilidad de cada consultorio sobre los datos que carga, la suspensión por uso indebido y la forma de contratar planes superiores (por demo, sin pasarela de pago).

#### Scenario: Visitante abre los términos
- **WHEN** un visitante abre `/terminos`
- **THEN** ve los términos con la fecha de última actualización

### Requirement: Enlaces desde el pie
Ambas páginas MUST enlazarse desde el pie de la landing y desde el pie del panel de acceso.

#### Scenario: Pie de la landing
- **WHEN** el visitante llega al final de la landing
- **THEN** encuentra los enlaces a privacidad y términos
