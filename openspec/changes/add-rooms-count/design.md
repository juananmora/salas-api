Slug: add-rooms-count
Iteración: iter-3

# Design: GET /rooms/count

## Decisión: ruta exacta en el switch de routeFor

`/rooms/count` se añade como caso exacto en el `switch` de `routeFor` (`src/server.js`), junto a `/rooms`, con `GET` que devuelve `{ count: store.listRooms().length }`.

- No hace falta regex: la coincidencia exacta de `pathname` ya separa `/rooms/count` de `/rooms`.
- `POST /rooms/count` no tiene handler para ese método, así que `routeFor` devuelve el 405 genérico «Método no permitido en esta ruta.» con `{ error }` (RF-03).
- El conteo sale de `store.listRooms()`; el store no cambia.

## Orden con GET /rooms/:id

El intent «Consultar una sala por su id» añade `GET /rooms/:id` en el mismo `routeFor`. Para que `count` nunca se tome como id (RF-02), la ruta `/rooms/count` se resuelve antes de cualquier regex `/rooms/:id`. Quien integre el segundo cambio debe conservar ese orden, o mantener el caso exacto antes de la regex.

## Fuera de alcance

Cambios en `GET /rooms`, `GET /rooms/:id`, reservas y dependencias.
