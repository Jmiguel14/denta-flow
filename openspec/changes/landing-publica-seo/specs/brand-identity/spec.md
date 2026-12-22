## ADDED Requirements

### Requirement: Icono como favicon
El sistema MUST usar el icono sin texto como favicon (`app/icon.svg`) en todas las páginas.

#### Scenario: Pestaña del navegador
- **WHEN** cualquier página de DentaFlow se abre en el navegador
- **THEN** la pestaña muestra el icono del diente con flecha

### Requirement: Logo con nombre en encabezados de acceso
El logo con el nombre MUST aparecer en la barra lateral del panel en escritorio y en las pantallas de acceso. En el encabezado móvil del panel MUST aparecer solo el icono.

#### Scenario: Barra lateral en escritorio
- **WHEN** un usuario con sesión abre el panel en escritorio
- **THEN** la barra lateral muestra el logo con el nombre

#### Scenario: Encabezado móvil
- **WHEN** un usuario abre el panel en un teléfono
- **THEN** el encabezado muestra solo el icono

### Requirement: Variante legible en tema oscuro
El logo MUST tener una variante de texto claro que se use cuando el tema activo sea oscuro, y una de texto navy para el tema claro.

#### Scenario: Tema oscuro
- **WHEN** el tema activo es oscuro
- **THEN** el nombre "DentaFlow" se lee con contraste suficiente sobre el fondo
