# room-reservations Specification

## Purpose

Reservas de salas por día: consulta de reservas con filtro opcional por sala (`GET /reservations?date=&roomId=`), con los errores 400 y 404 en español.

## Requirements

### Requirement: RF-07 Filtrar reservas por sala

La API MUST responder `GET /reservations?date=YYYY-MM-DD&roomId=<id>` con status 200 y solo las reservas de esa sala en esa fecha. Si la sala existe y no tiene reservas ese día, MUST responder 200 con `[]`.

#### Scenario: AC-21 Filtro por sala con reservas

- **WHEN** un cliente pide `GET /reservations?date=2027-03-10&roomId=room-1` y hay reservas de `room-1` y de otras salas ese día
- **THEN** recibe 200 con solo las reservas de `room-1` de ese día
- Validación: `test/server.test.js` (caso filtro por sala) y `npm test`

#### Scenario: AC-22 Sala existente sin reservas ese día

- **WHEN** un cliente pide `GET /reservations?date=2027-03-11&roomId=room-2` y `room-2` no tiene reservas ese día
- **THEN** recibe 200 con `[]`
- Validación: `test/server.test.js` (caso sala sin reservas) y `npm test`

### Requirement: RF-08 Sin roomId, respuesta igual

Sin el parámetro `roomId`, la API MUST responder `GET /reservations?date=YYYY-MM-DD` con las mismas reservas y el mismo orden que antes del cambio: las de todas las salas de ese día.

#### Scenario: AC-23 Consulta sin roomId

- **WHEN** un cliente pide `GET /reservations?date=2027-03-10` sin `roomId`
- **THEN** recibe 200 con las reservas de todas las salas de ese día, en el mismo orden que antes
- Validación: `test/server.test.js` (caso consulta por día, existente) y `npm test`

### Requirement: RF-09 Sala inexistente

Si `roomId` no corresponde a ninguna sala, la API MUST responder 404 con `{ "error": "..." }` con un mensaje en español.

#### Scenario: AC-24 roomId que no existe

- **WHEN** un cliente pide `GET /reservations?date=2027-03-10&roomId=room-999`
- **THEN** recibe 404 con `{ "error": "..." }` en español
- Validación: `test/server.test.js` (caso sala inexistente en la consulta) y `npm test`

### Requirement: RF-10 roomId vacío

Si `roomId` está presente pero vacío o solo con espacios, la API MUST responder 400 con `{ "error": "..." }`. No MUST tratarse como si no hubiera filtro.

#### Scenario: AC-25 roomId vacío

- **WHEN** un cliente pide `GET /reservations?date=2027-03-10&roomId=`
- **THEN** recibe 400 con `{ "error": "..." }` y no recibe reservas
- Validación: `test/server.test.js` (caso roomId vacío) y `npm test`

### Requirement: RF-11 date sigue obligatoria

La API MUST exigir `date` válida aunque se envíe `roomId`. El orden de validación MUST ser: 400 por fecha, después 400 por `roomId` vacío y por último 404 por sala inexistente.

#### Scenario: AC-26 Fecha ausente o no válida con roomId

- **WHEN** un cliente pide `GET /reservations?roomId=room-1` sin `date`, o con `date=2027-02-30`
- **THEN** recibe 400 con `{ "error": "..." }`
- Validación: `test/server.test.js` (caso fecha inválida con roomId) y `npm test`

#### Scenario: AC-27 Fecha inválida y sala inexistente

- **WHEN** un cliente pide `GET /reservations?date=2027-02-30&roomId=room-999`
- **THEN** recibe 400 por la fecha, no 404 por la sala
- Validación: `test/server.test.js` (caso orden de validación) y `npm test`

### Requirement: RNF-04 Sin dependencias nuevas

El cambio MUST NOT añadir dependencias de runtime y MUST limitar sus cambios de código a `src/server.js` y `src/store.js`.

#### Scenario: AC-28 Dependencias y ficheros tocados

- **WHEN** se revisa el cambio
- **THEN** `package.json` no cambia en `dependencies` y el código modificado está solo en `src/server.js` y `src/store.js`
- Validación: revisión del diff (`git diff --stat`) y `package.json`

### Requirement: RNF-05 Tests y cobertura

Los casos nuevos MUST tener tests con `node:test` y la cobertura de línea MUST ser de al menos 80 %.

#### Scenario: AC-29 Suite y cobertura

- **WHEN** se ejecuta `npm test`
- **THEN** todos los tests pasan y la cobertura de línea es de al menos 80 %
- Validación: `npm test` (salida con `--experimental-test-coverage`)

### Requirement: RF-01 Consultar una sala por su id

La API MUST responder `GET /rooms/:id` con status 200 y el objeto de la sala cuyo `id` coincide, con los campos `id`, `name` y `capacity`, en el mismo formato que cada elemento de `GET /rooms`.

#### Scenario: AC-01 Sala existente

- **WHEN** un cliente pide `GET /rooms/room-1` y existe una sala con `id` `room-1`
- **THEN** recibe 200 con `{ id, name, capacity }` de esa sala
- Validación: `test/server.test.js` (caso 200 de sala por id) y `npm test`

#### Scenario: AC-02 Mismo formato que el listado

- **WHEN** un cliente compara `GET /rooms/room-2` con el elemento `room-2` de `GET /rooms`
- **THEN** ambos objetos tienen los mismos campos y valores
- Validación: `test/server.test.js` (caso comparación con `GET /rooms`) y `npm test`

### Requirement: RF-02 Sala inexistente responde 404 con código

Si ninguna sala tiene el `id` pedido, la API MUST responder 404 con `{ "error": "<mensaje en español>", "code": "SALA_NO_ENCONTRADA" }`. El `code` es el identificador estable de la práctica «Formato de los errores» (Prácticas de Salas (prueba #71) v1 @ccd4005 §1.1.1).

#### Scenario: AC-03 Id que no existe

- **WHEN** un cliente pide `GET /rooms/room-999` y no existe ninguna sala con ese `id`
- **THEN** recibe 404 con `error` en español y `code` igual a `SALA_NO_ENCONTRADA`
- Validación: `test/server.test.js` (caso 404 con code) y `npm test`

### Requirement: RF-03 Id vacío o mal codificado responde 404

La API MUST tratar un `id` vacío o que no se pueda decodificar como sala inexistente: responde 404 con el cuerpo de RF-02 y MUST NOT responder 500.

#### Scenario: AC-04 Id vacío

- **WHEN** un cliente pide `GET /rooms/` sin id
- **THEN** recibe 404 con `code` igual a `SALA_NO_ENCONTRADA`
- Validación: `test/server.test.js` (caso id vacío) y `npm test`

#### Scenario: AC-05 Id mal codificado

- **WHEN** un cliente pide `GET /rooms/%E0%A4%A`, secuencia de escape no válida
- **THEN** recibe 404 con `code` igual a `SALA_NO_ENCONTRADA` y no recibe 500
- Validación: `test/server.test.js` (caso id mal codificado) y `npm test`

### Requirement: RNF-01 Cambio acotado y sin dependencias

El cambio MUST limitar sus cambios de código a `src/server.js` y `src/store.js`, y MUST NOT añadir dependencias de runtime.

#### Scenario: AC-06 Ficheros y dependencias tocados

- **WHEN** se revisa el diff del cambio
- **THEN** el código de producción modificado está solo en `src/server.js` y `src/store.js`; los tests nuevos van en `test/server.test.js` (RNF-02) y la documentación en `README.md` (RNF-03); `package.json` no cambia en `dependencies`
- Validación: revisión de `git diff --stat` y de `package.json`

### Requirement: RNF-02 Tests y cobertura

Los casos nuevos MUST tener tests con `node:test` en `test/server.test.js`, y la cobertura de línea MUST ser de al menos 80 %.

#### Scenario: AC-07 Suite y cobertura

- **WHEN** se ejecuta `npm test`
- **THEN** todos los tests pasan y la cobertura de línea es de al menos 80 %
- Validación: `npm test` (salida con la cobertura de línea)

### Requirement: RNF-03 Ruta documentada en el README

`README.md` MUST incluir `GET /rooms/:id` en su tabla de rutas, con sus respuestas 200 y 404.

#### Scenario: AC-08 Tabla de rutas actualizada

- **WHEN** se lee la tabla de rutas de `README.md`
- **THEN** aparece `GET /rooms/:id` con la respuesta 200 y la respuesta 404
- Validación: revisión manual de `README.md`
