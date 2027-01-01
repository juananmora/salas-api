# Spec Delta: room-reservations

## ADDED Requirements

### Requirement: RF-01 Filtrar reservas por sala

La API MUST responder `GET /reservations?date=YYYY-MM-DD&roomId=<id>` con status 200 y solo las reservas de esa sala en esa fecha. Si la sala existe y no tiene reservas ese día, MUST responder 200 con `[]`.

#### Scenario: AC-01 Filtro por sala con reservas

- **WHEN** un cliente pide `GET /reservations?date=2027-03-10&roomId=room-1` y hay reservas de `room-1` y de otras salas ese día
- **THEN** recibe 200 con solo las reservas de `room-1` de ese día
- Validación: `test/server.test.js` (caso filtro por sala) y `npm test`

#### Scenario: AC-02 Sala existente sin reservas ese día

- **WHEN** un cliente pide `GET /reservations?date=2027-03-11&roomId=room-2` y `room-2` no tiene reservas ese día
- **THEN** recibe 200 con `[]`
- Validación: `test/server.test.js` (caso sala sin reservas) y `npm test`

### Requirement: RF-02 Sin roomId, respuesta igual

Sin el parámetro `roomId`, la API MUST responder `GET /reservations?date=YYYY-MM-DD` con las mismas reservas y el mismo orden que antes del cambio: las de todas las salas de ese día.

#### Scenario: AC-03 Consulta sin roomId

- **WHEN** un cliente pide `GET /reservations?date=2027-03-10` sin `roomId`
- **THEN** recibe 200 con las reservas de todas las salas de ese día, en el mismo orden que antes
- Validación: `test/server.test.js` (caso consulta por día, existente) y `npm test`

### Requirement: RF-03 Sala inexistente

Si `roomId` no corresponde a ninguna sala, la API MUST responder 404 con `{ "error": "..." }` con un mensaje en español.

#### Scenario: AC-04 roomId que no existe

- **WHEN** un cliente pide `GET /reservations?date=2027-03-10&roomId=room-999`
- **THEN** recibe 404 con `{ "error": "..." }` en español
- Validación: `test/server.test.js` (caso sala inexistente en la consulta) y `npm test`

### Requirement: RF-04 roomId vacío

Si `roomId` está presente pero vacío o solo con espacios, la API MUST responder 400 con `{ "error": "..." }`. No MUST tratarse como si no hubiera filtro.

#### Scenario: AC-05 roomId vacío

- **WHEN** un cliente pide `GET /reservations?date=2027-03-10&roomId=`
- **THEN** recibe 400 con `{ "error": "..." }` y no recibe reservas
- Validación: `test/server.test.js` (caso roomId vacío) y `npm test`

### Requirement: RF-05 date sigue obligatoria

La API MUST exigir `date` válida aunque se envíe `roomId`. El orden de validación MUST ser: 400 por fecha, después 400 por `roomId` vacío y por último 404 por sala inexistente.

#### Scenario: AC-06 Fecha ausente o no válida con roomId

- **WHEN** un cliente pide `GET /reservations?roomId=room-1` sin `date`, o con `date=2027-02-30`
- **THEN** recibe 400 con `{ "error": "..." }`
- Validación: `test/server.test.js` (caso fecha inválida con roomId) y `npm test`

#### Scenario: AC-07 Fecha inválida y sala inexistente

- **WHEN** un cliente pide `GET /reservations?date=2027-02-30&roomId=room-999`
- **THEN** recibe 400 por la fecha, no 404 por la sala
- Validación: `test/server.test.js` (caso orden de validación) y `npm test`

### Requirement: RNF-01 Sin dependencias nuevas

El cambio MUST NOT añadir dependencias de runtime y MUST limitar sus cambios de código a `src/server.js` y `src/store.js`.

#### Scenario: AC-08 Dependencias y ficheros tocados

- **WHEN** se revisa el cambio
- **THEN** `package.json` no cambia en `dependencies` y el código modificado está solo en `src/server.js` y `src/store.js`
- Validación: revisión del diff (`git diff --stat`) y `package.json`

### Requirement: RNF-02 Tests y cobertura

Los casos nuevos MUST tener tests con `node:test` y la cobertura de línea MUST ser de al menos 80 %.

#### Scenario: AC-09 Suite y cobertura

- **WHEN** se ejecuta `npm test`
- **THEN** todos los tests pasan y la cobertura de línea es de al menos 80 %
- Validación: `npm test` (salida con `--experimental-test-coverage`)
