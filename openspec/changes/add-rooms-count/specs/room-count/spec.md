# Spec Delta

## Purpose

Conteo de las salas del almacén en memoria mediante `GET /rooms/count`, para que los clientes no descarguen la lista completa.

## ADDED Requirements

### Requirement: RF-01 Contar las salas

La API MUST responder `GET /rooms/count` con status 200 y un objeto `{ "count": <número de salas> }`, contando las salas del almacén.

#### Scenario: AC-01 Conteo con las salas de ejemplo

- **WHEN** un cliente pide `GET /rooms/count` con el almacén inicial
- **THEN** recibe 200 con `{ "count": 3 }`
- Validación: `test/server.test.js` (caso conteo de salas) y `npm test`

### Requirement: RF-02 Ruta de conteo sin confundirse con un id

La API MUST resolver la ruta exacta `/rooms/count` como conteo de salas, nunca como el identificador de una sala.

#### Scenario: AC-02 Ruta de conteo no es un id

- **WHEN** un cliente pide `GET /rooms/count`
- **THEN** recibe 200 con el conteo y no un 404 por sala inexistente
- Validación: `test/server.test.js` (caso conteo de salas) y `npm test`

### Requirement: RF-03 Método no permitido en el conteo

La API MUST responder 405 con `{ "error": "..." }` en español a cualquier método distinto de GET sobre `/rooms/count`.

#### Scenario: AC-03 POST sobre el conteo

- **WHEN** un cliente pide `POST /rooms/count`
- **THEN** recibe 405 con `{ "error": "..." }` en español
- Validación: `test/server.test.js` (caso método no permitido) y `npm test`

### Requirement: RNF-01 Sin dependencias y con tests

El cambio MUST NOT añadir dependencias de ejecución y MUST llegar con sus tests, manteniendo la cobertura de línea de `src/server.js` por encima del 80 %.

#### Scenario: AC-04 Dependencias y cobertura

- **WHEN** se integra el cambio
- **THEN** `package.json` conserva sus dependencias y `npm test` pasa con los casos de conteo incluidos
- Validación: `package.json` (sin cambios de dependencias) y `npm test` (cobertura de `src/server.js` ≥ 80 %)
