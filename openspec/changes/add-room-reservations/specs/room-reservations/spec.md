# room-reservations Specification

## ADDED Requirements

### Requirement: RF-01 Listar salas

La API SHALL responder `GET /rooms` con status 200 y un array de salas `{ "id", "name", "capacity" }`, con tres salas de ejemplo en memoria.

#### Scenario: Salas de ejemplo

- **WHEN** un cliente pide `GET /rooms`
- **THEN** recibe 200 con tres salas, cada una con `id` string, `name` string y `capacity` number

### Requirement: RF-02 Consultar reservas de un día

La API SHALL responder `GET /reservations?date=YYYY-MM-DD` con status 200 y un array de las reservas de ese día de todas las salas. Si la fecha falta o no es válida, SHALL responder 400.

#### Scenario: Día con reservas

- **WHEN** un cliente pide `GET /reservations?date=2027-03-10` y hay reservas ese día
- **THEN** recibe 200 con esas reservas de todas las salas

#### Scenario: Fecha inválida

- **WHEN** un cliente pide `GET /reservations?date=2027-02-30` o sin `date`
- **THEN** recibe 400 con `{ "error": "..." }`

### Requirement: RF-03 Crear reserva

La API SHALL crear la reserva de `POST /reservations` (`{ roomId, date, startTime, endTime, reservedBy }`) con status 201 y devolverla con un `id` generado por el servidor. Las reservas de la misma sala y día SHALL NOT solaparse.

#### Scenario: Reserva válida

- **WHEN** un cliente envía una reserva válida
- **THEN** recibe 201 con la reserva, y la reserva aparece en `GET /reservations` de su día

#### Scenario: Solape en la misma sala

- **WHEN** existe una reserva de 10:00 a 11:00 en la sala A y se crea otra en la sala A de 10:30 a 11:30
- **THEN** recibe 409 con `{ "error": "..." }` y la reserva no se guarda

#### Scenario: Consecutivas y salas distintas

- **WHEN** existe una reserva en la sala A que acaba a las 10:00 y se crea otra en la sala A desde las 10:00, o en la sala B a las 10:00
- **THEN** ambas reciben 201

#### Scenario: Datos inválidos

- **WHEN** falta un campo, `startTime` no es `HH:MM` de 24 h, o `endTime` ≤ `startTime`
- **THEN** recibe 400 con `{ "error": "..." }`

#### Scenario: Sala inexistente

- **WHEN** `roomId` no corresponde a ninguna sala
- **THEN** recibe 404 con `{ "error": "..." }`

### Requirement: RF-04 Anular reserva

La API SHALL responder `DELETE /reservations/{id}` con status 204 y sin cuerpo cuando la reserva existe, eliminándola y liberando su hora. Si no existe, SHALL responder 404.

#### Scenario: Anulación

- **WHEN** un cliente borra una reserva existente
- **THEN** recibe 204 sin cuerpo, la reserva deja de aparecer en su día y su hora queda libre

#### Scenario: Reserva inexistente

- **WHEN** un cliente borra un `id` que no existe
- **THEN** recibe 404 con `{ "error": "..." }`

### Requirement: RF-05 Formato de error

Toda respuesta de error SHALL tener cuerpo JSON `{ "error": "mensaje legible en español" }`.

#### Scenario: Error en JSON

- **WHEN** una petición falla con 400, 404 o 405
- **THEN** el cuerpo es JSON con la clave `error`

### Requirement: RF-06 CORS

Todas las respuestas SHALL incluir `Access-Control-Allow-Origin: *`. Las respuestas a `OPTIONS` SHALL responder 204 con `Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS` y `Access-Control-Allow-Headers: Content-Type`.

#### Scenario: Preflight

- **WHEN** un navegador envía `OPTIONS /reservations` desde otro origen
- **THEN** recibe 204 con las cabeceras CORS indicadas

### Requirement: RNF-01 Almacenamiento en memoria

Los datos SHALL guardarse solo en memoria, sin base de datos ni login, y el cambio SHALL NOT añadir dependencias de runtime.

#### Scenario: Sin dependencias nuevas

- **WHEN** se revisa `package.json` tras el cambio
- **THEN** no hay dependencias nuevas

### Requirement: RNF-02 Tests y cobertura

El comportamiento nuevo SHALL tener tests con `node:test` en `test/*.test.js`, con cobertura de línea de al menos 80 %.

#### Scenario: Suite verde

- **WHEN** se ejecuta `npm test`
- **THEN** los tests pasan y la cobertura de línea es al menos 80 %

### Requirement: RNF-03 Validación de entrada

La API SHALL validar todo lo recibido: fecha `YYYY-MM-DD` real, `HH:MM` de 00:00 a 23:59, y cuerpo JSON válido.

#### Scenario: Fecha imposible

- **WHEN** un cliente envía `date` `2027-02-30`
- **THEN** recibe 400

#### Scenario: Cuerpo malformado

- **WHEN** un cliente envía un cuerpo que no es JSON
- **THEN** recibe 400 con `{ "error": "..." }`
