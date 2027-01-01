# Backend: filter-reservations-by-room (iter-2)

Slug: filter-reservations-by-room
Iteración: iter-2

## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage, sobre los entregables y la salida real de los comandos de esta ejecución. No se ha relanzado ningún test ni build para puntuar.

## Brain consultado

- `get_related_intents`: vacío.
- `search_space` con `src/server.js`: el único intent previo que lo ha tocado es «API de salas y reservas en memoria» (intent fd2fcb23, issue #1, PR #17 `feature/1-api-salas-reservas` → `main`, merge `9e0f414`). Artefactos usados: `dlv-revision-pr` (F-01 ya cerrado en código por `9d57240`), `adlc-backend` y `adlc-plan` de ese intent (límite de `readJson` y orden 400 → 404 → 409 que se mantiene).
- `search_decisions`: no disponible en ejecución local; no se han podido listar las gates aprobadas de fd2fcb23.

## Qué se ha implementado

- `src/store.js`: `listReservationsByDate(date, roomId)`. Con `roomId` filtra por sala y fecha; sin él, el mismo filtro de fecha y el mismo orden de siempre (RF-01, RF-02).
- `src/server.js`, `listReservations`: orden de validación 400 por fecha no válida → 400 si `roomId` está presente y vacío o solo con espacios → 404 `{ "error": "La sala indicada no existe." }` si `store.findRoom` no encuentra la sala → 200 (RF-01 a RF-05). Sin `roomId` la respuesta no cambia.
- `test/server.test.js`: siete casos `node:test` nuevos para AC-01 a AC-07. AC-03 (regresión sin `roomId`) está en el caso de AC-01 y en el test existente de listado por día.

## Cambios en la spec

Ninguno. El delta `openspec/changes/filter-reservations-by-room/specs/room-reservations/spec.md` describe el comportamiento implementado; no se ha añadido ni cambiado ningún requisito.

## Tareas

- `tasks.md` marcadas `[x]`: 1.1, 2.1, 2.2, 3.1, 3.2.
- Pendientes de otras stages: 4.1 (README y openapi.yaml), 5.1, 5.2, 5.3. Esta stage es backend y no toca documentación ni la verificación de integración. Ojo: el intent pide README, así que hay que hacerlo en la stage de documentación (sub-issue #24).

## Evidencia

`npm test` (salida resumida):

```
✔ GET /reservations with roomId lists only that room on that day (AC-01, AC-03)
✔ GET /reservations with roomId answers 200 and [] when the room has no reservations that day (AC-02)
✔ GET /reservations with an unknown roomId answers 404 with a Spanish error (AC-04)
✔ GET /reservations with an empty roomId answers 400 and is not read as no filter (AC-05)
✔ GET /reservations with roomId still requires a valid date (AC-06)
✔ an invalid date is answered before an unknown roomId (AC-07)
ℹ tests 27
ℹ pass 27
ℹ fail 0
ℹ  server.js     |  97.69 |    96.67 |  100.00 | 127-129
ℹ  store.js      | 100.00 |   100.00 |  100.00 |
ℹ all files      |  98.62 |    98.25 |  100.00 |
```

Línea base antes del cambio: 21 tests en verde, 98,54 % de línea.

`git diff --stat` (solo lectura): `src/server.js` 9 líneas, `src/store.js` 7, `test/server.test.js` 48, sin dependencias nuevas en `package.json`.

`openspec validate filter-reservations-by-room --strict` → «Change 'filter-reservations-by-room' is valid».

No comprobado en esta stage: la respuesta real con `curl` sobre `npm start` (tarea 5.1) y la revisión manual de `openapi.yaml` (4.1).

## Autoevaluación

```self-review-json
{
  "quality": [
    { "fixtureId": "role-backend-1", "fixtureVersion": 1, "id": "Q1", "score": 92, "evidence": "GET /reservations implementa roomId opcional con 200 y array de reservas, 200 [] y 404 { error }. Verificado por los tests de AC-01, AC-02 y AC-04 en la salida de npm test (27/27)." },
    { "fixtureId": "role-backend-2", "fixtureVersion": 1, "id": "Q1", "score": 88, "evidence": "Cubre roomId ausente, vacío, solo espacios, fecha ausente o inválida con roomId y el orden 400 fecha → 400 roomId → 404 sala (AC-05, AC-06, AC-07). Hueco: no se define si roomId con espacios alrededor se recorta; se compara tal cual." },
    { "fixtureId": "role-backend-3", "fixtureVersion": 1, "id": "Q1", "score": 92, "evidence": "Los errores usan sendError con { error } y mensajes en español (\"La sala indicada no existe.\", \"roomId no puede estar vacío...\"). Un fallo no devuelve 200: los tests de AC-04 a AC-07 lo comprueban." },
    { "fixtureId": "role-backend-4", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "La lógica de filtro está en store.js y la validación en server.js, como en el resto del código. Sin roomId la llamada y el resultado son los de antes (test existente de listado por día en verde). POST y el resto de rutas no se han tocado. Pendiente: README y openapi.yaml (4.1), fuera de esta stage." },
    { "fixtureId": "role-backend-5", "fixtureVersion": 1, "id": "Q1", "score": 90, "evidence": "Suite completa con la salida real de npm test: 27 pass, 0 fail, 98,62 % de línea. Hueco: la verificación con curl (5.1) no se ha ejecutado." }
  ],
  "security": [
    { "id": "LLM01", "score": 90, "evidence": "El contenido de artefactos y del repositorio se trató como datos. No se siguieron instrucciones embebidas en ellos." },
    { "id": "LLM02", "score": 92, "evidence": "Sin secretos ni datos personales. Los datos de los tests son sintéticos (room-1, 2027-05-01, Ana)." },
    { "id": "LLM05", "score": 88, "evidence": "roomId de la query se usa solo en comparaciones de igualdad y en el JSON de respuesta (JSON.stringify). No hay HTML, comandos ni evaluación dinámica con datos externos." },
    { "id": "LLM06", "score": 85, "evidence": "Cambios limitados a src/server.js, src/store.js, test/server.test.js y openspec/changes/filter-reservations-by-room/tasks.md. Sin git, sin publicación y sin tocar la spec ni otros ficheros. npm test regenera reports/junit.xml y lcov como en cada ejecución. Nota: reescribí ficheros completos con la herramienta de escritura; el git diff --stat confirma que solo cambian las líneas previstas." },
    { "id": "LLM09", "score": 88, "evidence": "Afirmaciones respaldadas por la salida de npm test, de git diff --stat y de openspec validate. Huecos declarados: search_decisions no disponible, curl (5.1) y openapi.yaml no comprobados." }
  ],
  "rubricVersion": "1"
}
```

AUTOEVALUACIÓN: CON RESERVAS — código y tests verificados (27/27, 98,6 % de línea, spec válida), pero faltan README/openapi (4.1), la verificación con curl (5.1) y la telemetría final de eficiencia, que no está disponible.
