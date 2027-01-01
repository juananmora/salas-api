# Tasks

Slug: filter-reservations-by-room
Iteración: iter-2

## 1. Almacén y consulta

- [x] 1.1 Añadir a `listReservationsByDate` en `src/store.js` un `roomId` opcional: con él filtra por sala además de por fecha; sin él devuelve las mismas reservas en el mismo orden que antes (RF-01, RF-02)
  - Verificación: tests AC-01, AC-02 y AC-03 de `test/server.test.js` pasan

## 2. API HTTP

- [x] 2.1 En `listReservations` de `src/server.js`, leer `roomId` y aplicar el orden de validación: 400 por fecha no válida (RF-05), después 400 si `roomId` está presente pero vacío o solo con espacios (RF-04), después 404 con `{ error }` en español si `store.findRoom` no encuentra la sala (RF-03, RF-05)
  - Verificación: tests AC-04, AC-05, AC-06 y AC-07 de `test/server.test.js` pasan
- [x] 2.2 Responder 200 solo con las reservas de esa sala y fecha, o con `[]` si la sala existe y no tiene reservas ese día (RF-01)
  - Verificación: tests AC-01 y AC-02 pasan, y la respuesta sin `roomId` sigue igual (AC-03)

## 3. Tests

- [x] 3.1 Añadir en `test/server.test.js` los casos `node:test` de AC-01 a AC-07; AC-03 es la regresión de la consulta sin `roomId` (RF-01 a RF-05, RNF-02)
  - Verificación: `npm test` pasa con los casos nuevos
- [x] 3.2 Comprobar que la cobertura de línea es de al menos 80 % con el código nuevo (RNF-02, AC-09)
  - Verificación: salida de `npm test` con `--experimental-test-coverage` muestra ≥ 80 % de línea

## 4. Documentación

- [x] 4.1 Actualizar `README.md` (tabla de rutas) y `openapi.yaml` (parámetro opcional `roomId` y respuesta 404 de `GET /reservations`) (RF-01, RF-03, RF-04)
  - Verificación: inspección del diff; no hay parser YAML en el entorno, así que `openapi.yaml` se revisa a mano y se deja dicho en el informe

## 5. Verificación de integración

- [x] 5.1 Recorrer con `npm start` y curl `GET /reservations`: sin `roomId`, con sala válida, con `roomId` vacío, con sala inexistente y con fecha inválida más `roomId` (RF-01 a RF-05)
  - Verificación: salida de curl con los códigos 200, 200, 400, 404 y 400 pegada en el informe
- [x] 5.2 Comprobar que no se añaden dependencias y que el código tocado está solo en `src/server.js` y `src/store.js` (RNF-01)
  - Verificación: `package.json` sin cambios en `dependencies` y `git diff --stat` sin código fuera de esos dos ficheros
- [x] 5.3 Validar la spec del cambio con `openspec validate filter-reservations-by-room --strict` (todos los requisitos)
  - Verificación: salida del comando sin errores; si `openspec` no está disponible, se revisa el formato a mano y se deja dicho

## Workflow follow-up

- Resolver antes del archivo los ids duplicados: `room-reservations` ya tiene RF-01 a RF-06, RNF-01 a RNF-03 y AC-01 a AC-20 de `add-room-reservations`.
- Archivar el cambio `filter-reservations-by-room` en `openspec/specs/` antes de la pull request.
- Decidir si `add-room-reservations` se archiva en esta PR (la PR #17 se fusionó sin archivar).
