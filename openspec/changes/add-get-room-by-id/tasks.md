# Tasks

Slug: add-get-room-by-id
Iteración: iter-3

## 1. Ruta y almacén

- [x] 1.1 Devolver la sala sin exponer el objeto interno del almacén: `findRoom` en `src/store.js` devuelve una copia, como ya hace `listRooms` (RF-01, RNF-01)
  - Verificación: test 2.1 pasa y `git diff -- src/store.js` muestra solo ese cambio
- [x] 1.2 Añadir `GET /rooms/:id` en `src/server.js` con la regex `^/rooms/([^/]*)$`; decodificar el id con `decodeURIComponent` dentro de try/catch y tratar el fallo como sala inexistente; responder 200 con la sala o 404 (RF-01, RF-02, RF-03)
  - Verificación: tests 2.1, 2.2 y 2.3 pasan
- [x] 1.3 Extender `sendError` para añadir `code` solo cuando se pasa, de modo que los errores existentes no cambien de cuerpo; el 404 de sala usa `code: 'SALA_NO_ENCONTRADA'` y mensaje en español (RF-02)
  - Verificación: tests 2.2 y 2.4 pasan y los tests existentes de `test/server.test.js` siguen verdes

## 2. Tests

- [x] 2.1 Test `GET /rooms/room-1` responde 200 con `{ id, name, capacity }`, y `GET /rooms/room-2` coincide con el elemento de `GET /rooms` (RF-01)
  - Verificación: `npm test` muestra el caso en verde
- [x] 2.2 Test `GET /rooms/room-999` responde 404 con `error` en español y `code: 'SALA_NO_ENCONTRADA'` (RF-02)
  - Verificación: `npm test` muestra el caso en verde
- [x] 2.3 Tests `GET /rooms/` (id vacío) y `GET /rooms/%E0%A4%A` (mal codificado) responden 404 con `code: 'SALA_NO_ENCONTRADA'` y nunca 500 (RF-03)
  - Verificación: `npm test` muestra el caso en verde
- [x] 2.4 Test de que el resto de errores de la API siguen sin `code` (p. ej. `GET /reservations` sin `date`) (RF-02, RNF-01)
  - Verificación: `npm test` muestra el caso en verde

## 3. Documentación

- [ ] 3.1 Añadir `GET /rooms/:id` a la tabla de rutas de `README.md` con sus respuestas 200 y 404 (RNF-03)
  - Verificación: revisión manual de `README.md`; la tabla incluye la fila nueva

## 4. Verificación de integración

- [x] 4.1 Ejecutar `npm test` completo: todo verde y cobertura de línea ≥ 80 % (RF-01, RF-02, RF-03, RNF-02)
  - Verificación: salida de `npm test` con el resumen de cobertura pegada en el informe de QA
- [x] 4.2 Revisar el diff: solo `src/server.js`, `src/store.js`, `test/server.test.js`, `README.md` y `openspec/`; `package.json` sin cambios en `dependencies` (RNF-01)
  - Verificación: `git diff --stat` y `git diff -- package.json`

## Workflow follow-up

- Decidir antes de archivar si `openapi.yaml` documenta la ruta nueva (fuera de alcance por defecto).
- Resolver la colisión de ids: `RF-01…RNF-03` también los usa el cambio `add-room-reservations` en la capability `room-reservations`.
- Archivar el cambio en `openspec/specs/` antes de la pull request.
