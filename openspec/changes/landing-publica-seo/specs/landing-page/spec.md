## ADDED Requirements

### Requirement: Landing pública en la raíz
El sistema MUST mostrar una página pública en `/` a visitantes sin sesión, con el titular, la descripción del producto, el video demo y las dos llamadas a la acción: crear cuenta gratis y pedir demo.

#### Scenario: Visitante sin sesión abre la raíz
- **WHEN** un visitante sin sesión abre `/`
- **THEN** ve la landing con el botón "Crear cuenta gratis" que lleva a `/auth/register`

#### Scenario: Usuario con sesión abre la raíz
- **WHEN** un usuario con sesión abre `/`
- **THEN** es redirigido a `/dashboard` sin ver la landing

### Requirement: Demo por WhatsApp
El botón "Pedir demo" MUST abrir WhatsApp con un mensaje prellenado hacia el número del operador en formato internacional (593988185518). El número MUST también mostrarse como texto seleccionable junto al botón.

#### Scenario: Pulsar "Pedir demo" en el teléfono
- **WHEN** el visitante pulsa "Pedir demo" en un teléfono con WhatsApp
- **THEN** se abre una conversación con el número del operador y el mensaje "Hola, quiero una demo de DentaFlow"

#### Scenario: WhatsApp no disponible
- **WHEN** el enlace no abre la aplicación
- **THEN** el número y el correo siguen visibles para copiarlos

### Requirement: Diseño responsivo sin desplazamiento horizontal
La landing MUST funcionar a ancho de teléfono (alrededor de 400 px) sin desplazamiento horizontal y con un margen lateral de al menos 16 px.

#### Scenario: Landing en teléfono
- **WHEN** la landing se abre con 400 px de ancho
- **THEN** ningún elemento sale de la pantalla y el video no se carga hasta que el visitante lo pulsa

### Requirement: Contenido sin promesas no verificadas
La landing MUST NOT mostrar precios, facturación electrónica del SRI ni cifras de clientes. El precio se describe como "a medida".

#### Scenario: Revisión del contenido
- **WHEN** se revisa el texto de la landing
- **THEN** no aparecen precios numéricos, menciones al SRI ni cifras de clientes
