# Proposal: Consultar una sala por su id

Slug: add-get-room-by-id

## Why

La API sabe listar las salas (`GET /rooms`), pero no permite pedir una sala concreta. Un cliente que ya conoce el `id` de una sala (por ejemplo, desde una reserva) tiene que descargar todo el listado para encontrarla. Se añade `GET /rooms/:id` para devolver esa sala directamente, o un error claro si no existe. Fuentes: [[adlc-solicitud]] y la práctica «Formato de los errores» (Prácticas de Salas (prueba #71) v1 @ccd4005 §1.1.1).

## What Changes

- RF-01: `GET /rooms/:id` devuelve 200 con el objeto de la sala (`id`, `name`, `capacity`), el mismo formato que cada elemento de `GET /rooms`.
- RF-02: si ninguna sala tiene ese `id`, la ruta devuelve 404 con `{ "error": "<mensaje en español>", "code": "SALA_NO_ENCONTRADA" }`.
- RF-03: un `id` vacío (`GET /rooms/`) o que no se puede decodificar (p. ej. `%E0%A4%A`) se trata como sala inexistente y responde 404 con el mismo cuerpo de RF-02; nunca 500.
- RNF-01: el cambio toca solo `src/store.js` (búsqueda por id, que ya existe como `findRoom`, y su uso por la ruta) y `src/server.js` (la ruta). No añade dependencias de runtime.
- RNF-02: tests `node:test` en `test/server.test.js` para 200, 404 con `code`, id vacío y id mal codificado; `npm test` con cobertura de línea ≥ 80 %.
- RNF-03: `README.md` añade `GET /rooms/:id` a la tabla de rutas.

Fuera de alcance: cambiar `GET /rooms`, reservas, el resto de errores de la API (que siguen sin `code`) y `openapi.yaml`, salvo que se decida en la spec.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `room-reservations`: se añade la consulta de una sala por su id. Su delta de spec se escribe en la stage de especificación (`specs/room-reservations/spec.md`).

## Impact

- Código: `src/server.js` (ruta `/rooms/:id`, regex que admite id vacío) y `src/store.js` (uso de `findRoom`, sin cambios de datos).
- Tests: `test/server.test.js` (casos nuevos).
- Documentación: `README.md` (tabla de rutas).
- API: ruta nueva, sin cambios en las existentes. El 404 nuevo es el primer error de la API con `code`.
- Reutilización en Brain: el intent «API de salas y reservas en memoria» (`fd2fcb23-0732-411a-ba47-293859ee248a`, SUCCEEDED) introdujo `GET /rooms` y el límite `MAX_BODY_BYTES` en `src/server.js`; este cambio no toca ninguno de los dos.
- Pendiente: si `openapi.yaml` debe documentar la ruta nueva.
