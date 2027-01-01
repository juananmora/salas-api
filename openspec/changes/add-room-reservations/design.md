# Design: add-room-reservations

Slug: add-room-reservations
Iteración: iter-1

Decisiones que el spec delta no fija. Lo demás (rutas, códigos, formato de error, CORS) sale de `specs/room-reservations/spec.md`.

## Decisiones

- **Orden de validación en `POST /reservations`**: primero 400 (campos, formato de fecha y hora, `endTime` posterior a `startTime`, JSON válido), después 404 (sala inexistente) y por último 409 (solape). Así una petición mal formada nunca llega a comprobar salas ni reservas.
- **Módulos**: `src/store.js` guarda salas y reservas en memoria y ofrece las operaciones; `src/validation.js` contiene validadores puros sin estado; `src/server.js` encamina rutas, aplica CORS y responde los errores. `src/items.js` desaparece.
- **Identificadores**: `crypto.randomUUID()` de `node:crypto` (módulo integrado, sin dependencias nuevas) para las reservas. Salas de ejemplo con ids fijos `room-1`, `room-2`, `room-3`.
- **Salas de ejemplo**: `Sala Aurora` (capacidad 4), `Sala Brisa` (8) y `Sala Cedro` (12).
- **Fecha real**: el formato `YYYY-MM-DD` se comprueba con una expresión regular y después con la ida y vuelta por `Date.UTC`, para rechazar `2027-02-30`.
- **Solape**: dos reservas de la misma sala y fecha se solapan si `a.startTime < b.endTime && b.startTime < a.endTime`. Con esa regla, una reserva que acaba a las 10:00 no choca con otra que empieza a las 10:00.
- **Métodos y rutas**: un método no admitido en una ruta conocida responde 405; una ruta desconocida responde 404. `OPTIONS` responde 204 en cualquier ruta (preflight).

## Open Questions

- Ninguna bloquea la construcción. La única ambigüedad —el orden 400/404 cuando la sala no existe y el cuerpo también es inválido— queda resuelta arriba y se revisa en la PR.
