# Proposal: Contar las salas

Slug: add-rooms-count

## Why

Los clientes del portal necesitan saber cuántas salas hay sin descargar la lista completa de `GET /rooms`. Es un cambio de solo lectura, pequeño y aislado, sobre el almacén en memoria que ya usa `GET /rooms`.

## What Changes

- RF-01: `GET /rooms/count` responde 200 con `{ "count": N }`, donde N es el número de salas del almacén (3 con los datos de ejemplo).
- RF-02: la ruta exacta `/rooms/count` se resuelve como conteo y nunca como identificador de sala; cualquier ruta `/rooms/:id` que añada otro cambio debe registrarse después de ella.
- RF-03: `POST /rooms/count` (y cualquier método distinto de GET) responde 405 con `{ "error": "..." }` en español, como el resto de rutas.
- RNF-01: sin dependencias nuevas; el cambio llega con su test en `test/server.test.js` y mantiene la cobertura de línea de `src/server.js` por encima del 80 % (CLAUDE.md).

## Capabilities

### New Capabilities

- `room-count`: conteo de salas del almacén mediante `GET /rooms/count`. Crea `specs/room-count/spec.md`.

### Modified Capabilities

Ninguna. `room-reservations` y `health-check` no cambian de comportamiento.

## Impact

- Código: `src/server.js` (nueva ruta en `routeFor`) y `test/server.test.js` (casos del conteo).
- APIs: nueva ruta `GET /rooms/count`. Ninguna ruta existente cambia.
- Datos: ninguno; el conteo sale de `store.listRooms()`.
- Documentación: `openapi.yaml` no se toca en este cambio. Queda como decisión abierta (ver solicitud: el formato de respuesta se confirma aquí, pero su documentación en OpenAPI se decide en la fase de plan).
- Coordinación: el intent «Consultar una sala por su id» (`GET /rooms/:id`, en curso) edita el mismo `routeFor` de `src/server.js`; el orden de rutas debe acordarse antes de integrar.
- Usuarios: clientes del portal de reservas.

requirements:
  - id: RF-01
    title: 'Contar las salas'
    category: functional
    priority: must-have
    description: 'GET /rooms/count responde 200 con un objeto JSON cuyo count es el número de salas del almacén.'
    acceptance_criteria:
      - 'Con las tres salas de ejemplo responde 200 y { "count": 3 }'
  - id: RF-02
    title: 'Ruta de conteo sin confundirse con un id'
    category: functional
    priority: must-have
    description: 'La ruta exacta /rooms/count se resuelve como conteo, nunca como identificador de sala.'
    acceptance_criteria:
      - 'GET /rooms/count devuelve el conteo y no un 404 por sala inexistente'
      - 'La ruta /rooms/count queda registrada antes que cualquier ruta /rooms/:id'
  - id: RF-03
    title: 'Método no permitido en conteo'
    category: functional
    priority: must-have
    description: 'Cualquier método distinto de GET sobre /rooms/count responde 405 con un error en español.'
    acceptance_criteria:
      - 'POST /rooms/count responde 405 con { "error": "..." }'
  - id: RNF-01
    title: 'Sin dependencias y con tests'
    category: constraint
    priority: must-have
    description: 'El cambio no añade dependencias y llega con test; la cobertura de línea de src/server.js se mantiene por encima del 80 %.'
    acceptance_criteria:
      - 'package.json no cambia sus dependencias'
      - 'npm test pasa con los casos de conteo incluidos'
