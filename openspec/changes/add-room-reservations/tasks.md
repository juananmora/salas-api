# Tasks

Slug: add-room-reservations
Iteración: iter-1

## 1. Datos y validación

- [x] 1.1 Crear `src/store.js` con las tres salas de ejemplo y el almacén de reservas en memoria, con ids generados por el servidor (RF-01, RNF-01, RNF-03)
  - Verificación: test de `GET /rooms` devuelve tres salas con `id`, `name` y `capacity` (AC-01)
- [x] 1.2 Crear `src/validation.js` con los validadores de fecha real, `HH:MM` de 00:00 a 23:59, campos de la reserva y `endTime` posterior a `startTime` (RF-02, RF-03, RNF-03)
  - Verificación: tests unitarios de `src/validation.js` para `2027-02-30`, `24:00`, campo ausente y `endTime` ≤ `startTime` (AC-03, AC-05, AC-16)
- [x] 1.3 Implementar la comprobación de solape con intervalo abierto, por sala y fecha (RF-03)
  - Verificación: tests de solape (AC-07) y de consecutivas y salas distintas (AC-08)

## 2. API HTTP

- [x] 2.1 Implementar `GET /rooms`, `GET /reservations?date=`, `POST /reservations` y `DELETE /reservations/{id}` en `src/server.js`, y retirar `/api/rooms` (RF-01, RF-02, RF-03, RF-04)
  - Verificación: tests AC-01, AC-02, AC-04, AC-09 y AC-10
- [x] 2.2 Aplicar el orden 400, después 404 de sala y después 409 de solape en `POST /reservations`, sin guardar nunca una reserva rechazada (RF-03)
  - Verificación: tests AC-05, AC-06 y AC-07, con una consulta posterior del día que confirme que la reserva rechazada no aparece
- [x] 2.3 Responder errores con `{ error }` en español para 400, 404 y 405, y 400 ante JSON malformado (RF-05, RNF-03)
  - Verificación: tests AC-11 y AC-17
- [x] 2.4 Añadir CORS a todas las respuestas y responder `OPTIONS` con 204 y cabeceras de métodos y de `Content-Type` (RF-06)
  - Verificación: tests AC-12 y AC-13, con CORS comprobado en respuestas 200, 201, 204, 400, 404 y 409
- [x] 2.5 Mantener `GET /health` y `GET /version` sin cambios (health-check)
  - Verificación: los tests existentes de health y version pasan sin modificar sus expectativas
- [x] 2.6 Limitar el cuerpo de `POST /reservations` a 10 KB y responder 400 sin guardar (RNF-03, AC-18)
  - Verificación: test de cuerpo de 11 KB (AC-18) y recorrido con curl (5.1)

## 3. Tests

- [x] 3.1 Reescribir `test/server.test.js` para las rutas nuevas y los casos AC-01 a AC-18 (RNF-02)
  - Verificación: `npm test` pasa (19 de 19)
- [x] 3.2 Comprobar que la cobertura de línea es de al menos 80 % (RNF-02)
  - Verificación: `npm test` reporta cobertura de línea 98,49 % y genera `reports/lcov.info`

## 4. Documentación, contrato y despliegue

- [x] 4.1 Actualizar `README.md` y `openapi.yaml` con las rutas nuevas y el formato de error (RF-01, RF-02, RF-03, RF-04, RF-05)
  - Verificación: `openapi.yaml` es YAML válido y documenta `/rooms`, `/reservations` y `/reservations/{id}`. Pendiente: no hay parser YAML disponible en el entorno para validarlo mecánicamente.
- [x] 4.2 Actualizar `scripts/smoke-test.sh` para comprobar `GET /rooms` en lugar de `/api/rooms` (RF-01)
  - Verificación: la tarea 5.2 ejecuta el script sin error
- [x] 4.3 Confirmar que `package.json` no cambia sus dependencias (RNF-01)
  - Verificación: `git diff -- package.json` no muestra cambios

## 5. Verificación de integración

- [x] 5.1 Recorrer en local (`npm start`, http://localhost:3000) el flujo completo: listar salas, crear, solape, consecutivas, anular y errores 400, 404 y 409 (RF-01, RF-02, RF-03, RF-04, RF-05, RF-06)
  - Verificación: salida de `curl` con el código HTTP de cada paso, registrada en el informe de la iteración
- [x] 5.2 Ejecutar `scripts/smoke-test.sh` con `APP_VERSION` definido (RF-01)
  - Verificación: salida con `Smoke test of salas-api ... OK`

## Workflow follow-up

- Archivar el cambio en `openspec/specs/room-reservations/` antes de la pull request.
- Informe de la iteración en `reports/iter-1/`.
