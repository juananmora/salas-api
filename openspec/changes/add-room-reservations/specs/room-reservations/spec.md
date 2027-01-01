# room-reservations Specification

## ADDED Requirements

### Requirement: RF-01 Listar salas

La API MUST responder `GET /rooms` con status 200 y un array de salas `{ "id", "name", "capacity" }`, con tres salas de ejemplo en memoria.

#### Scenario: AC-01 Salas de ejemplo

- **WHEN** un cliente pide `GET /rooms`
- **THEN** recibe 200 con un array de tres salas, cada una con `id` string, `name` string y `capacity` number
- Validación: `test/server.test.js` (caso GET /rooms) y `npm test`

### Requirement: RF-02 Consultar reservas de un día

La API MUST responder `GET /reservations?date=YYYY-MM-DD` con status 200 y un array de las reservas de ese día de todas las salas. Si la fecha falta o no es válida, MUST responder 400 con `{ "error": "..." }`.

#### Scenario: AC-02 Día con reservas de todas las salas

- **WHEN** un cliente pide `GET /reservations?date=2027-03-10` y hay reservas de varias salas ese día
- **THEN** recibe 200 con todas esas reservas, de todas las salas
- Validación: `test/server.test.js` (caso consulta por día) y `npm test`

#### Scenario: AC-03 Fecha ausente o no válida

- **WHEN** un cliente pide `GET /reservations` sin `date`, o con `date=2027-02-30`
- **THEN** recibe 400 con `{ "error": "..." }`
- Validación: `test/server.test.js` (casos fecha ausente y fecha inválida) y `npm test`

### Requirement: RF-03 Crear reserva

La API MUST crear la reserva de `POST /reservations` (`{ roomId, date, startTime, endTime, reservedBy }`) con status 201, devolverla con un `id` generado por el servidor y guardarla. Las reservas de la misma sala y día MUST NOT solaparse; el intervalo es abierto, de modo que una reserva que acaba a las 10:00 no solapa con una que empieza a las 10:00.

#### Scenario: AC-04 Reserva válida

- **WHEN** un cliente envía una reserva válida para una sala existente y un día sin solape
- **THEN** recibe 201 con la reserva, incluido su `id`, y la reserva aparece en `GET /reservations` de ese día
- Validación: `test/server.test.js` (caso creación válida) y `npm test`

#### Scenario: AC-05 Datos ausentes, no válidos o rango de horas incorrecto

- **WHEN** falta un campo, `startTime` o `endTime` no son `HH:MM` de 00:00 a 23:59, o `endTime` no es posterior a `startTime`
- **THEN** recibe 400 con `{ "error": "..." }` y la reserva no se guarda
- Validación: `test/server.test.js` (casos 400 de POST /reservations) y `npm test`

#### Scenario: AC-06 Sala inexistente

- **WHEN** `roomId` no corresponde a ninguna sala
- **THEN** recibe 404 con `{ "error": "..." }` y la reserva no se guarda
- Validación: `test/server.test.js` (caso sala inexistente) y `npm test`

#### Scenario: AC-07 Solape en la misma sala y día

- **WHEN** existe una reserva de 10:00 a 11:00 en la sala A y se envía otra en la sala A de 10:30 a 11:30
- **THEN** recibe 409 con `{ "error": "..." }` y la reserva no se guarda
- Validación: `test/server.test.js` (caso solape) y `npm test`

#### Scenario: AC-08 Consecutivas y salas distintas

- **WHEN** existe una reserva en la sala A que acaba a las 10:00 y se envía otra en la sala A que empieza a las 10:00, o se envía una en la sala B a la misma hora
- **THEN** ambas reciben 201
- Validación: `test/server.test.js` (casos consecutivas y salas distintas) y `npm test`

### Requirement: RF-04 Anular reserva

La API MUST responder `DELETE /reservations/{id}` con status 204 y sin cuerpo cuando la reserva existe, eliminándola para que su hora quede libre. Si no existe, MUST responder 404 con `{ "error": "..." }`.

#### Scenario: AC-09 Anulación de una reserva existente

- **WHEN** un cliente borra una reserva existente
- **THEN** recibe 204 sin cuerpo, la reserva deja de aparecer en `GET /reservations` de su día y su hora puede reservarse de nuevo
- Validación: `test/server.test.js` (caso anulación y reserva liberada) y `npm test`

#### Scenario: AC-10 Anulación de una reserva inexistente

- **WHEN** un cliente borra un `id` que no existe
- **THEN** recibe 404 con `{ "error": "..." }`
- Validación: `test/server.test.js` (caso anulación inexistente) y `npm test`

### Requirement: RF-05 Formato de error

Toda respuesta de error MUST tener cuerpo JSON `{ "error": "mensaje legible en español" }`.

#### Scenario: AC-11 Error con cuerpo JSON

- **WHEN** una petición falla con 400, 404 o 405
- **THEN** el cuerpo es JSON con la clave `error` y un mensaje en español
- Validación: `test/server.test.js` (comprobación del cuerpo de los errores) y `npm test`

### Requirement: RF-06 CORS

Todas las respuestas MUST incluir `Access-Control-Allow-Origin: *`. Las respuestas a `OPTIONS` MUST responder 204 con `Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS` y `Access-Control-Allow-Headers: Content-Type`.

#### Scenario: AC-12 Cabeceras CORS en las respuestas

- **WHEN** un cliente de otro origen pide cualquier ruta de la API
- **THEN** la respuesta incluye `Access-Control-Allow-Origin: *`
- Validación: `test/server.test.js` (cabeceras CORS) y `npm test`

#### Scenario: AC-13 Preflight

- **WHEN** un navegador envía `OPTIONS /reservations` desde otro origen
- **THEN** recibe 204 sin cuerpo con `Access-Control-Allow-Methods` y `Access-Control-Allow-Headers` indicadas
- Validación: `test/server.test.js` (caso preflight) y `npm test`

### Requirement: RNF-01 Almacenamiento en memoria

Los datos MUST guardarse solo en memoria, sin base de datos ni login, y el cambio MUST NOT añadir dependencias de runtime.

#### Scenario: AC-14 Sin dependencias nuevas

- **WHEN** se revisa `package.json` tras el cambio
- **THEN** no hay dependencias nuevas respecto a la versión anterior
- Validación: `git diff -- package.json` (sin cambios en `dependencies`) y revisión en la PR

### Requirement: RNF-02 Tests y cobertura

El comportamiento nuevo MUST tener tests con `node:test` en `test/*.test.js`, con cobertura de línea de al menos 80 %.

#### Scenario: AC-15 Suite verde con cobertura suficiente

- **WHEN** se ejecuta `npm test`
- **THEN** los tests pasan y la cobertura de línea es al menos 80 %
- Validación: `npm test` y `reports/lcov.info`

### Requirement: RNF-03 Validación de entrada

La API MUST validar todo lo recibido: fecha `YYYY-MM-DD` real, `HH:MM` de 00:00 a 23:59 y cuerpo JSON válido. Los `id` MUST ser generados por el servidor. `roomId` MUST tener como máximo 64 caracteres y `reservedBy` 100, y el almacén en memoria MUST admitir como máximo 1000 reservas.

#### Scenario: AC-16 Fecha imposible

- **WHEN** un cliente envía `date` `2027-02-30` en `GET /reservations` o en `POST /reservations`
- **THEN** recibe 400 con `{ "error": "..." }`
- Validación: `test/server.test.js` (caso fecha imposible) y `npm test`

#### Scenario: AC-17 Cuerpo que no es JSON

- **WHEN** un cliente envía a `POST /reservations` un cuerpo que no es JSON válido
- **THEN** recibe 400 con `{ "error": "..." }`
- Validación: `test/server.test.js` (caso cuerpo malformado) y `npm test`

#### Scenario: AC-18 Cuerpo demasiado grande

- **WHEN** un cliente envía a `POST /reservations` un cuerpo de más de 10 KB
- **THEN** recibe 400 con `{ "error": "..." }` sin leer el resto del cuerpo en memoria y la reserva no se guarda
- Validación: `test/server.test.js` (caso cuerpo demasiado grande) y `npm test`

#### Scenario: AC-19 Campos demasiado largos

- **WHEN** un cliente envía `roomId` de más de 64 caracteres o `reservedBy` de más de 100
- **THEN** recibe 400 con `{ "error": "..." }` y la reserva no se guarda
- Validación: `test/validation.test.js` y `npm test`

#### Scenario: AC-20 Almacén lleno

- **WHEN** ya hay 1000 reservas y un cliente envía otra válida
- **THEN** recibe 503 con `{ "error": "..." }` y la reserva no se guarda
- Validación: `test/server.test.js` y `npm test`
