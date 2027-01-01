Slug: add-rooms-count
Iteración: iter-3

# Tasks

## 1. Implementación de GET /rooms/count

- [ ] 1.1 Añadir el caso exacto `'/rooms/count'` en el `switch` de `routeFor` de `src/server.js`, con `GET` que responde `{ count: store.listRooms().length }` con 200, sin regex y sin pasar por `/rooms/:id` (RF-01, RF-02)
  - Verificación: `npm test` pasa con el test de 1.2; inspección de que el caso va en el `switch` y ninguna regex de `/rooms/:id` captura `count` antes
- [ ] 1.2 Test de `GET /rooms/count` en `test/server.test.js`: 200 con `{ count: 3 }` con el almacén inicial, sin 404 (RF-01, RF-02; AC-01, AC-02)
  - Verificación: `npm test` ejecuta el caso «GET /rooms/count» y pasa
- [ ] 1.3 Test de `POST /rooms/count` en `test/server.test.js`: 405 con `{ error }` en español (RF-03; AC-03)
  - Verificación: `npm test` ejecuta el caso de método no permitido y pasa

## 2. Documentación

- [ ] 2.1 Añadir `GET /rooms/count` a la tabla de rutas de `README.md` (RF-01)
  - Verificación: inspección de la tabla; la fila indica el conteo y el 200 con `{ "count": N }`
- [ ] 2.2 Documentar `GET /rooms/count` en `openapi.yaml`, con respuesta 200 y esquema `{ count: integer }` (RF-01)
  - Verificación: el YAML sigue siendo válido y `/rooms/count` aparece con su respuesta 200

## 3. Verificación de integración

- [ ] 3.1 Comprobar que `npm test` pasa con los casos de conteo y que la cobertura de línea de `src/server.js` es de al menos 80 % (RNF-01; AC-04)
  - Verificación: salida de `npm test` con el resumen de cobertura
- [ ] 3.2 Comprobar que `package.json` no cambia sus dependencias y que `openspec validate add-rooms-count --strict` es válido (RNF-01; AC-04)
  - Verificación: `git diff` limitado a `src/`, `test/`, `README.md`, `openapi.yaml` y `openspec/changes/add-rooms-count/`; salida de `openspec validate`

## Workflow follow-up

- Coordinar con el intent «Consultar una sala por su id» (`GET /rooms/:id`) el orden de rutas en `src/server.js` antes de integrar (ver design.md).
- Archivar el cambio en `openspec/specs/room-count/` antes de la pull request.
