# Proposal: Añadir salas y reservas en memoria

Slug: add-room-reservations

## Why

Un portal de reserva de salas de reuniones, consumido desde otro origen, necesita una API que liste salas, muestre las reservas de un día, cree y anule reservas. Hoy el servicio solo tiene un placeholder (`/api/rooms`) y no hay modelo de reservas. Se hace ahora porque es el primer feature de negocio del componente. Fuente: [[adlc-solicitud]].

## What Changes

- **BREAKING** Se sustituye el placeholder `GET /api/rooms` y `GET /api/rooms/:id` por `GET /rooms`, sin prefijo `/api`.
- RF-01: `GET /rooms` devuelve 200 con un array de salas `{ id, name, capacity }`, con tres salas de ejemplo.
- RF-02: `GET /reservations?date=YYYY-MM-DD` devuelve 200 con las reservas de ese día de todas las salas; fecha ausente o no válida → 400.
- RF-03: `POST /reservations` crea una reserva y responde 201 con la reserva. Datos ausentes o no válidos, o `endTime` no posterior a `startTime` → 400; sala inexistente → 404; solape en la misma sala y día → 409 sin guardar.
- RF-04: `DELETE /reservations/{id}` anula la reserva con 204 sin cuerpo; si no existe → 404.
- RF-05: Los errores responden `{ "error": "mensaje en español" }`.
- RF-06: CORS en todas las respuestas (`Access-Control-Allow-Origin: *`, `GET, POST, DELETE, OPTIONS`, `Content-Type`); `OPTIONS` → 204.
- RNF-01: Almacenamiento solo en memoria, sin base de datos, sin login y sin dependencias nuevas.
- RNF-02: Nuevo comportamiento cubierto con tests `node:test` y cobertura de línea ≥ 80 %.
- RNF-03: Se valida todo lo recibido (fecha real, `HH:MM` 00:00–23:59, cuerpo JSON de como máximo 10 KB). Los IDs los genera el servidor.
- Se mantienen `GET /health` y `GET /version` sin cambios.
- Se actualizan `README.md` y `openapi.yaml`, que hoy documentan `/api/rooms`.
- Se actualiza `scripts/smoke-test.sh`, que comprueba `GET /api/rooms` en el despliegue y dejaría de funcionar con la ruta nueva.

## Capabilities

### New Capabilities

- `room-reservations`: listar salas, consultar, crear y anular reservas de salas en memoria, con validación y CORS. Spec delta en `specs/room-reservations/spec.md`.

### Modified Capabilities

- Ninguna. `health-check` no cambia su comportamiento.

## Impact

- Código: `src/store.js` (sustituye a `src/items.js`: salas de ejemplo y reservas en memoria), `src/server.js` (rutas nuevas, CORS, validación, límite de cuerpo).
- Tests: `test/server.test.js` se reescribe para las rutas nuevas.
- Documentación: `README.md`, `openapi.yaml`.
- Scripts: `scripts/smoke-test.sh` pasa a comprobar `GET /rooms`.
- API: cambia la ruta pública del placeholder; ningún consumidor previo, la web consumidora está en otro repositorio y usará el contrato nuevo.
- Dependencias, datos y despliegue: sin cambios. Los datos se pierden al reiniciar, esperado por el intent.

## Requirements

```yaml
requirements:
  - id: RF-01
    title: 'Listar salas'
    category: functional
    priority: must-have
    description: 'GET /rooms devuelve las salas con id, name y capacity, incluidas tres salas de ejemplo.'
    acceptance_criteria:
      - 'GET /rooms responde 200 con un array de tres salas de ejemplo'
  - id: RF-02
    title: 'Consultar reservas de un día'
    category: functional
    priority: must-have
    description: 'GET /reservations?date=YYYY-MM-DD devuelve las reservas de ese día de todas las salas.'
    acceptance_criteria:
      - 'Fecha válida responde 200 con array de reservas de ese día'
      - 'Fecha ausente o no válida responde 400'
  - id: RF-03
    title: 'Crear reserva'
    category: functional
    priority: must-have
    description: 'POST /reservations crea una reserva sin solape en la misma sala y día.'
    acceptance_criteria:
      - 'Reserva válida responde 201 y aparece al consultar su día'
      - 'Datos ausentes o no válidos, o endTime no posterior a startTime, responde 400'
      - 'Sala inexistente responde 404'
      - 'Solape en la misma sala y día responde 409 y no se guarda'
      - 'Reservas consecutivas (10:00 y 10:00) y a la misma hora en salas distintas se admiten'
  - id: RF-04
    title: 'Anular reserva'
    category: functional
    priority: must-have
    description: 'DELETE /reservations/{id} elimina la reserva y libera su hora.'
    acceptance_criteria:
      - 'Reserva existente responde 204 sin cuerpo y deja de aparecer en su día'
      - 'Reserva inexistente responde 404'
  - id: RF-05
    title: 'Errores en formato común'
    category: functional
    priority: must-have
    description: 'Todo error responde { error } con mensaje legible en español.'
    acceptance_criteria:
      - 'Cada respuesta de error tiene cuerpo JSON con la clave error'
  - id: RF-06
    title: 'CORS'
    category: functional
    priority: must-have
    description: 'La API admite peticiones desde otro origen.'
    acceptance_criteria:
      - 'Cabeceras Access-Control-Allow-Origin, Methods (GET, POST, DELETE, OPTIONS) y Headers (Content-Type) presentes'
      - 'OPTIONS responde 204'
  - id: RNF-01
    title: 'Almacenamiento en memoria sin dependencias nuevas'
    category: constraint
    priority: must-have
    description: 'Datos solo en memoria, sin base de datos, sin login y sin dependencias de runtime nuevas.'
    acceptance_criteria:
      - 'package.json no añade dependencias'
  - id: RNF-02
    title: 'Tests y cobertura'
    category: non-functional
    priority: must-have
    description: 'Tests con node:test y cobertura de línea de al menos 80 %.'
    acceptance_criteria:
      - 'npm test pasa y la cobertura de línea es ≥ 80 %'
  - id: RNF-03
    title: 'Validación de entrada'
    category: non-functional
    priority: must-have
    description: 'Se valida todo lo recibido: fecha real, HH:MM en 24 h, cuerpo JSON y tamaño máximo de 10 KB.'
    acceptance_criteria:
      - 'Fecha como 2027-02-30 responde 400'
      - 'Cuerpo JSON malformado responde 400'
      - 'Cuerpo de más de 10 KB responde 400 y no se guarda'
```
