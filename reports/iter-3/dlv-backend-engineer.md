# Backend: add-get-room-by-id (iter-3)

AVISO: las herramientas de Brain (`search_space`, `get_related_intents`), de artefactos (`get_artifact`, `lookup_artifacts`) y de fuentes (`search_sources`, en la segunda consulta) han fallado con «Tool execution failed». `adlc-plan` y `adlc-criterios` no se han podido leer; el alcance sale de `openspec/changes/add-get-room-by-id/` (tasks.md, specs) y de `CLAUDE.md`/`README.md`.

Slug: add-get-room-by-id
Iteración: iter-3

## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage, sobre los entregables y la salida real de `npm test` de esta ejecución. No se ha relanzado ningún test ni build para puntuar.

## Fuentes y Brain consultados

- `search_sources` con «errores»: devolvió `[]` (sin fuentes aprobadas). Un segundo intento con «Formato de los errores» falló con «Tool execution failed». No se ha llamado a `get_source_section` porque no hay sección que recuperar.
- Fuente usada, leída en el repositorio: `docs/practicas/errores.md`, commit `ccd4005` («docs: prácticas de errores de la API (fuente de prueba)»), sección «## Formato de los errores»: cada error lleva `error` (mensaje en español) y `code` (identificador estable en mayúsculas, p. ej. `SALA_NO_ENCONTRADA`). La referencia del requisito en la spec («Prácticas de Salas (prueba #71) v1 @ccd4005 §1.1.1») no la he podido verificar en una fuente aprobada: el `§1.1.1` no aparece en el fichero del repositorio.
- `search_space` con `src/server.js`: falló (dos intentos). Brain no ha podido confirmar el trabajo previo sobre `src/server.js`. Lo que sigue sale de `reports/iter-2/dlv-backend-engineer.md` del propio repositorio: el intent previo fd2fcb23 («API de salas y reservas en memoria», PR #17) es el que introdujo `sendError`, `readJson` y el orden 400 → 404 → 409, que se mantiene.

## Qué se ha implementado

- `src/store.js`: `findRoom` devuelve una copia de la sala (o `null`), como ya hacía `listRooms` (tarea 1.1, RF-01, RNF-01).
- `src/server.js`:
  - `sendError(res, status, error, code)`: añade `code` solo si se pasa; los errores existentes no cambian de cuerpo (tarea 1.3, RF-02).
  - `sendRoomNotFound`: 404 con `{ error: 'La sala indicada no existe.', code: 'SALA_NO_ENCONTRADA' }`.
  - `getRoom`: decodifica el id con `decodeURIComponent` dentro de try/catch; un fallo de decodificación y un id vacío terminan como sala inexistente, nunca 500. Responde 200 con la sala (tarea 1.2, RF-01, RF-02, RF-03).
  - `routeFor`: ruta `^/rooms/([^/]*)$` (GET; otros métodos dan 405 como en el resto de rutas).
- `test/server.test.js`: cinco casos nuevos (tareas 2.1–2.4 y un test de copia de `findRoom`):
  - 200 con `{ id, name, capacity }` y comparación con el listado (AC-01, AC-02);
  - 404 con `error` en español y `code` (AC-03);
  - id vacío y mal codificado con 404 y sin 500 (AC-04, AC-05);
  - errores existentes (`GET /reservations` sin `date`) sin `code` (AC-06);
  - `findRoom` devuelve copia.
- `openspec/changes/add-get-room-by-id/tasks.md`: marcadas `[x]` 1.1, 1.2, 1.3, 2.1, 2.2, 2.3 y 2.4.

No marcadas (otras stages): 3.1 (README), 4.1 y 4.2. El README no se ha tocado: la tabla de rutas es la tarea 3.1 de la fase de documentación.

## Cambios en la spec

Ninguno. Los requisitos RF-01 a RNF-03 y los escenarios AC-01 a AC-08 describen lo implementado. Queda abierto el seguimiento de `tasks.md`: decidir si `openapi.yaml` documenta la ruta (fuera de alcance por defecto).

## Evidencia

`npm test` (salida real, resumida):

```
✔ GET /rooms/:id answers the room in the same shape as the list (AC-01, AC-02)
✔ GET /rooms/:id for an unknown room answers 404 with a Spanish error and code (AC-03)
✔ GET /rooms/:id with an empty or malformed id answers 404 and never 500 (AC-04, AC-05)
✔ errors without a code keep their body: only room-not-found carries one (AC-06)
✔ findRoom returns a copy, so callers cannot change the store
... (27 casos previos, en verde)
ℹ tests 32
ℹ pass 32
ℹ fail 0
ℹ server.js     | 98.03 | 97.18 | 100.00 | 149-151
ℹ store.js      | 100.00 | 100.00 | 100.00 |
ℹ all files     | 98.76 | 98.41 | 100.00 |
```

Antes del cambio: 27 tests en verde (salida de iter-2 del repositorio). Las líneas 149-151 sin cubrir son el `catch` 500 del manejador general, preexistente y fuera de este cambio.

`git diff --stat`: `src/server.js` +23/−1, `src/store.js` +4/−1, `test/server.test.js` y `tasks.md`. Sin cambios en `package.json`.

No comprobado en esta stage: la respuesta real con `curl` sobre `npm start` y la revisión del README y de `openapi.yaml`.

## Autoevaluación

```self-review-json
{
  "quality": [
    {"fixtureId":"role-backend-1","fixtureVersion":1,"id":"Q1","score":90,"evidence":"GET /rooms/:id implementado en src/server.js con 200 y { id, name, capacity } (test 'answers the room in the same shape as the list'); el método POST da 405 como el resto de rutas."},
    {"fixtureId":"role-backend-2","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Id vacío (/rooms/) y mal codificado (%E0%A4%A) cubiertos por test; no hay validación de longitud del id porque la spec no la pide."},
    {"fixtureId":"role-backend-3","fixtureVersion":1,"id":"Q1","score":90,"evidence":"404 con { error, code: 'SALA_NO_ENCONTRADA' } y error en español; errores existentes sin code (test AC-06). Npm test: 32/32 en verde."},
    {"fixtureId":"role-backend-4","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Lógica en createApp/routeFor y store.findRoom (dueños existentes); findRoom devuelve copia sin cambiar listRooms ni las reservas. Los consumidores de sendError siguen iguales porque code es opcional. openapi.yaml no se ha tocado: es decisión pendiente del tasks.md."},
    {"fixtureId":"role-backend-5","fixtureVersion":1,"id":"Q1","score":85,"evidence":"npm test ejecutado: 32 tests, 0 fallos, cobertura de línea 98,76 %. No se ha probado con curl contra npm start (gap declarado)."}
  ],
  "security": [
    {"id":"LLM01","score":90,"evidence":"No se han seguido instrucciones de ficheros; se usó solo la spec y tasks.md del repositorio. Las herramientas de Brain y fuentes fallaron y se ha declarado."},
    {"id":"LLM02","score":95,"evidence":"Sin secretos ni datos personales en el informe; los datos de prueba son las salas de ejemplo del repositorio."},
    {"id":"LLM05","score":85,"evidence":"El id de la URL se trata como dato no confiable: decodeURIComponent dentro de try/catch; la respuesta sale por JSON.stringify; no hay construcción de comandos ni HTML."},
    {"id":"LLM06","score":85,"evidence":"Cambios limitados a src/server.js, src/store.js, test/server.test.js, tasks.md y reports/iter-3. README, openapi.yaml y package.json no se han tocado."},
    {"id":"LLM09","score":80,"evidence":"Se declaran las fallos de search_sources, search_space, get_related_intents, get_artifact y lookup_artifacts. La referencia §1.1.1 de la spec no está verificada en una fuente aprobada."}
  ]
}
```

Eficiencia: no disponible, pendiente de telemetría final.

AUTOEVALUACIÓN: CON RESERVAS — código y tests verdes con evidencia real, pero Brain, artefactos y fuentes no se han podido consultar y el README, openapi y la verificación con curl quedan para otras stages.
