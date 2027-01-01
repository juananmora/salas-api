# Proposal: Filtrar reservas por sala

Slug: filter-reservations-by-room

## Why

`GET /reservations?date=YYYY-MM-DD` devuelve las reservas de todas las salas de un día, pero el portal de reservas necesita ver solo las de una sala. El cambio es pequeño y se hace ahora porque la API base ya está fusionada (PR #17 de juananmora/salas-api, intent «API de salas y reservas en memoria», issue #1). Fuente: [[adlc-solicitud]].

## Estado verificado

- `src/server.js`: `listReservations` exige `date` válida (400) y llama a `store.listReservationsByDate(date)`, que filtra solo por fecha. `store.findRoom(id)` ya existe y sirve para el 404.
- Origen: PR #17 (`feature/1-api-salas-reservas` → `main`, merge `9e0f414`), cambio `add-room-reservations` (iter-1), todavía sin archivar en `openspec/specs/`.
- `dlv-revision-pr` marca F-01 (límites de `roomId` y `reservedBy` y tope de reservas) como abierto. El código y el historial lo cierran en `9d57240`, incluido en la PR #17: `src/validation.js` limita 64 y 100 caracteres y `src/store.js` aplica el tope. Se toma el código como verdad; el artefacto de revisión está desactualizado.
- S-03 (CORS `*` sin autenticación) es un riesgo aceptado pendiente de decisión humana. Este cambio no lo toca.

## What Changes

- RF-01: `GET /reservations?date=YYYY-MM-DD&roomId=<id>` devuelve 200 solo con las reservas de esa sala en esa fecha. Si la sala existe y no tiene reservas ese día, devuelve `[]`.
- RF-02: Sin `roomId`, la respuesta y el orden de los resultados son los actuales.
- RF-03: `roomId` que no corresponde a ninguna sala responde 404 con `{ "error": "..." }` en español.
- RF-04: `roomId` presente pero vacío (`?roomId=`) responde 400 con `{ "error": "..." }`. Decisión de esta propuesta: no se trata como si no hubiera filtro.
- RF-05: `date` sigue siendo obligatoria. Sin fecha válida responde 400 aunque se envíe `roomId`. Orden de validación: 400 por fecha, después 400 por `roomId` vacío y por último 404 por sala inexistente, igual que `POST /reservations`.
- RNF-01: Sin dependencias nuevas. Los cambios de código se limitan a `src/server.js` y `src/store.js`.
- RNF-02: Tests `node:test` para los casos nuevos y para la respuesta sin `roomId`; cobertura de línea ≥ 80 %.
- Se actualizan `README.md` (tabla de rutas) y `openapi.yaml` (parámetro `roomId` y respuesta 404), porque `openapi.yaml` es el contrato del repositorio.

Sin cambios: `POST /reservations`, `DELETE /reservations/{id}`, `GET /rooms`, formato de error y CORS.

## Capabilities

### New Capabilities

- Ninguna.

### Modified Capabilities

- `room-reservations`: RF-01 a RF-05 amplían la consulta de reservas por día del requisito de `GET /reservations`. Su base es `openspec/changes/add-room-reservations/specs/room-reservations/spec.md`, que aún no está en `openspec/specs/`. El delta se escribe en la stage de especificación.

## Impact

- Código: `src/server.js` (lectura de `roomId`, validación, 404) y `src/store.js` (`listReservationsByDate` acepta `roomId` opcional).
- Tests: `test/server.test.js` (casos con y sin `roomId`, 400 por `roomId` vacío, 404 por sala inexistente).
- Documentación: `README.md` y `openapi.yaml`.
- API: compatible hacia atrás, porque el parámetro es opcional. Nueva respuesta 404 en `GET /reservations`.
- Datos, dependencias, despliegue y `scripts/smoke-test.sh`: sin cambios.

## Decisiones y preguntas abiertas

- Decidido en esta propuesta: `roomId` vacío responde 400 (RF-04). Confirmable en la gate.
- Abierto para una persona: archivar `add-room-reservations` en esta PR o dejarlo para otra. La regla del repositorio exige archivar antes de la PR, pero la PR #17 se fusionó sin archivar. Esta propuesta no lo archiva.
- `search_decisions` no está disponible en esta ejecución local, así que no se han podido listar las gates aprobadas del intent fd2fcb23. Las referencias salen de sus artefactos (`pull-request`, `dlv-revision-pr`, `adlc-seguridad`).

## Requirements

```yaml
requirements:
  - id: RF-01
    title: 'Filtrar reservas por sala'
    category: functional
    priority: must-have
    description: 'GET /reservations?date=YYYY-MM-DD&roomId=<id> devuelve solo las reservas de esa sala en esa fecha.'
    acceptance_criteria:
      - 'Con roomId de una sala existente y date válida, responde 200 solo con las reservas de esa sala y fecha'
      - 'Sala existente sin reservas ese día responde 200 con []'
  - id: RF-02
    title: 'Sin roomId, respuesta igual'
    category: functional
    priority: must-have
    description: 'Sin roomId, GET /reservations responde igual que antes.'
    acceptance_criteria:
      - 'GET /reservations?date=YYYY-MM-DD sin roomId devuelve las mismas reservas y el mismo orden que antes'
  - id: RF-03
    title: 'Sala inexistente'
    category: functional
    priority: must-have
    description: 'Un roomId que no corresponde a ninguna sala responde 404 con error en español.'
    acceptance_criteria:
      - 'roomId inexistente responde 404 con un cuerpo { error } en español'
  - id: RF-04
    title: 'roomId vacío'
    category: functional
    priority: must-have
    description: 'Un roomId presente pero vacío responde 400 con error.'
    acceptance_criteria:
      - 'GET /reservations?date=YYYY-MM-DD&roomId= responde 400 con { error }'
  - id: RF-05
    title: 'date sigue obligatoria'
    category: functional
    priority: must-have
    description: 'La fecha sigue siendo obligatoria y válida aunque se envíe roomId.'
    acceptance_criteria:
      - 'Fecha ausente o no válida responde 400, también cuando se envía roomId'
  - id: RNF-01
    title: 'Sin dependencias nuevas'
    category: constraint
    priority: must-have
    description: 'El cambio no añade dependencias de runtime y toca solo src/server.js y src/store.js en código.'
    acceptance_criteria:
      - 'package.json no añade dependencias'
  - id: RNF-02
    title: 'Tests y cobertura'
    category: non-functional
    priority: must-have
    description: 'Tests con node:test para los casos nuevos y cobertura de línea de al menos 80 %.'
    acceptance_criteria:
      - 'npm test pasa y la cobertura de línea es de al menos 80 %'
```
