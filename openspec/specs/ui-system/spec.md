# ui-system Specification

## Purpose

Sistema visual de DentaFlow: tokens de color y sombra, tema claro, oscuro o del sistema, componentes base accesibles y estados de hover, foco, deshabilitado y transición. Define cómo se ve y reacciona la interfaz en móvil y escritorio.

## Requirements

### Requirement: Tema claro, oscuro o sistema
La aplicación MUST ofrecer un selector de tema con las opciones claro, oscuro y sistema. La elección MUST guardarse en el navegador y aplicarse sin recargar.

#### Scenario: Cambiar a oscuro
- **WHEN** el usuario elige "Oscuro"
- **THEN** la interfaz cambia a tema oscuro y la elección se conserva al volver a abrir la app

#### Scenario: Seguir el sistema
- **WHEN** el usuario elige "Sistema"
- **THEN** la interfaz sigue la preferencia del sistema operativo

### Requirement: Estados interactivos consistentes
Todos los controles interactivos MUST mostrar estados de hover, foco visible, deshabilitado y transición.

#### Scenario: Foco con teclado
- **WHEN** el usuario navega con Tab por un botón
- **THEN** el botón muestra un anillo de foco visible

### Requirement: Navegación responsiva
En escritorio la navegación MUST estar en una barra lateral y en móvil en una barra inferior. Ninguna pantalla MUST tener desbordes horizontales a 375 px.

#### Scenario: Pacientes en móvil
- **WHEN** un miembro abre Pacientes desde un teléfono
- **THEN** la lista se muestra en tarjetas sin scroll horizontal

### Requirement: Accesibilidad básica
El documento MUST declarar `lang="es"`. Los campos de texto MUST usar 16 px o más en móvil para evitar el zoom automático en iOS.

#### Scenario: Idioma del documento
- **WHEN** se carga cualquier página
- **THEN** el elemento `html` tiene `lang="es"`
