# Informe de backend: add-room-reservations (iter-1)

Slug: add-room-reservations
Iteración: iter-1

## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final del informe, sobre la evidencia de esta ejecución (sin repetir la stage ni modificar entregables tras ella).

## Fuentes consultadas

- Revisión independiente `adlc-review` (KO): hallazgos R-01 a R-07. Leída antes de decidir, como indica la corrección del equipo.
- Plan `adlc-plan` y criterios `adlc-criterios` (AC-01 a AC-17, más AC-18 añadido en esta iteración).
- Spec delta `openspec/changes/add-room-reservations/specs/room-reservations/spec.md`, `proposal.md`, `design.md`, `tasks.md`.
- `CLAUDE.md`, `package.json` (engines Node >=24, sin dependencias), `openspec/config.yaml`.
- Brain: `get_related_intents` y `search_space` devolvieron listas vacías (el space no tiene repositorios cargados). No hay nada que citar de otros intents.

## Respuesta a la revisión (KO)

| Hallazgo | Acción en esta iteración | Evidencia |
| --- | --- | --- |
| R-01 (bloqueante) `smoke-test.sh` llama a `/api/rooms` | Cambiado a `GET /rooms`; comprueba `"capacity"` en la respuesta | Smoke test ejecutado: `Smoke test of salas-api 1.0.0 in dev: OK` |
| R-02 (bloqueante) `README.md` y `openapi.yaml` documentan `/api/rooms` | Reescritos con `/rooms`, `/reservations`, `/reservations/{id}`, errores `{ error }` y CORS | Contenido revisado a mano. No validado con parser YAML (ver Pendiente) |
| R-03 (medio) cuerpo sin límite de tamaño | Límite de 10 KB en `readJson`; por encima, 400 `{ error }` sin acumular en memoria. Añadido AC-18 al delta de spec | Test "a body over 10 KB answers 400 and stores nothing"; curl con cuerpo de 11 KB → 400 |
| R-04 (menor) sin límite de longitud en `roomId` y `reservedBy` | No implementado: la spec no lo pide y añadirlo sería comportamiento fuera del delta | — (decisión de alcance, ver abajo) |
| R-05 (menor) CORS solo probado en GET | Test ampliado a respuestas 200, 400, 404, 201, 409, 204 | Test "every response carries the CORS origin header, whatever the method and status" |
| R-06 (menor) ruta de evidencia de AC-15 | `npm test` regenera `reports/lcov.info` (LF 199, LH 196, 98,49 %) | Salida de `npm test` y recuento de `reports/lcov.info` |
| R-07 (menor) mensaje «La fecha es obligatoria» para fecha imposible | Mensaje único: «Falta la fecha o no es válida: usa el formato YYYY-MM-DD y una fecha real.» | Test con `assert.match(..., /no es válida/)` y curl con `2027-02-30` |

## Cambios de spec

- `specs/room-reservations/spec.md`: añadido `#### Scenario: AC-18 Cuerpo demasiado grande` bajo RNF-03 (400 con `{ error }`, sin guardar). Motivo: R-03; el comportamiento nuevo debe estar en el delta.
- `proposal.md`: RNF-03 menciona el límite de 10 KB y el requisito de RNF-03 añade su criterio de aceptación.
- `tasks.md`: nueva tarea 2.6 (límite de cuerpo, AC-18). Estados revisados con evidencia: 4.2, 4.3 y 5.1 marcadas `[x]` ahora; 5.1 estaba marcada sin evidencia en la iteración anterior y se ha repetido. 4.1 queda `[ ]`.

## Cambios en el repositorio

- `src/server.js`: límite de 10 KB en `readJson` (`MAX_BODY_BYTES`); mensaje de fecha corregido.
- `test/server.test.js`: reescrito para AC-01 a AC-18 (19 tests en total).
- `README.md` y `openapi.yaml`: rutas nuevas y formato de error.
- `scripts/smoke-test.sh`: comprueba `GET /rooms`.
- `src/store.js`, `src/validation.js`, `test/validation.test.js`: sin cambios en esta iteración.
- `package.json`: sin cambios.

## Tareas

- 1.1, 1.2, 1.3: hechas (tests unitarios y de integración en `npm test`).
- 2.1 a 2.5: hechas; ver cambios arriba para 2.3 y 2.4 (CORS ampliado).
- 2.6: hecha. Límite de 10 KB; test AC-18 y curl.
- 3.1: hecha. `npm test` 19/19.
- 3.2: hecha. Línea 98,49 %, `reports/lcov.info` generado por `npm test`.
- 4.1: en curso. README y openapi actualizados; falta validar `openapi.yaml` con un parser YAML (no disponible en el entorno).
- 4.2: hecha. Verificada por la ejecución de 5.2.
- 4.3: hecha. `git diff -- package.json` sin salida.
- 5.1: hecha. Recorrido completo con curl (ver evidencia).
- 5.2: hecha. Smoke test con `APP_VERSION=1.0.0` → OK.

## Evidencia

### npm test

```
ℹ tests 19
ℹ pass 19
ℹ fail 0
ℹ all files      |  98.49 |    98.00 |  100.00 |
NPM_TEST_EXIT=0
```

Cobertura de `reports/lcov.info`: LF=199, LH=196, 98,49 %. Las líneas sin cubrir son el `catch` de 500 de `server.js`.

### Recorrido con curl (`npm start`, http://localhost:3000)

```
[1] GET /rooms                               200  (room-1 Sala Aurora, room-2 Sala Brisa, room-3 Sala Cedro)
[2] POST 10:00-11:00 room-1                  201
[3] POST 10:30-11:30 room-1 (solape)         409  {"error":"La sala ya está reservada en ese horario."}
[4] POST 11:00-12:00 room-1 (consecutiva)    201
[5] POST 10:00-11:00 room-2 (misma hora)     201
[6] GET /reservations?date=2027-03-10        200  (3 reservas)
[7] POST roomId room-9                       404  {"error":"La sala indicada no existe."}
[8] POST endTime 10:00 < startTime 11:00     400  {"error":"La hora de fin debe ser posterior a la de inicio."}
[9] GET /reservations (sin date)             400  {"error":"Falta la fecha o no es válida: ..."}
[10] GET /reservations?date=2027-02-30       400  {"error":"Falta la fecha o no es válida: ..."}
[11] DELETE /reservations/{id}               204
[12] DELETE mismo id                         404  {"error":"No existe ninguna reserva con ese id."}
[13] OPTIONS /reservations                   204  Access-Control-Allow-Origin: *, Allow-Methods: GET, POST, DELETE, OPTIONS, Allow-Headers: Content-Type
[14] GET /api/rooms                          404
[15] POST cuerpo de 11 KB                    400  {"error":"El cuerpo supera el tamaño máximo de 10 KB."}
[16] GET /health → {"status":"ok"}; GET /version → {"version":"0.0.0","environment":"local"}
```

### Smoke test

```
APP_VERSION=1.0.0 bash scripts/smoke-test.sh dev
{"status":"ok"}
{"version":"1.0.0","environment":"dev"}
Smoke test of salas-api 1.0.0 in dev: OK
SMOKE_EXIT=0
```

### Fichero `package.json`

`git diff -- package.json` sin salida: sin cambios.

## Decisiones

- R-04 (longitud máxima de `roomId` y `reservedBy`) no se implementa: la spec no la pide. Si el equipo la quiere, se añade como requisito nuevo en el delta antes de codificarla.
- Retirar `/api/rooms` se mantiene como BREAKING, tal como declara el proposal. Los consumidores (smoke test y docs) se han actualizado en esta iteración; el consumidor externo (la web de otro repositorio) usa el contrato nuevo.
- Estado 400 para cuerpo demasiado grande (no 413): el contrato solo define 400 para datos no válidos.

## Lo que no se ha comprobado

- `openapi.yaml` como YAML válido: no hay parser YAML en el entorno (Python sin `pyyaml`, sin Ruby). Queda `[ ]` en 4.1 hasta validarlo.
- Node >=24: el entorno tiene Node v22.24.0; `package.json` pide >=24 y no se ha comprobado en esa versión.
- Consumo real desde un navegador de otro origen: CORS se ha comprobado con curl y con tests, no en un navegador.
- Ejecución de `openspec validate add-room-reservations --strict`: el comando `openspec` no se ha ejecutado en esta stage.

## Pendiente (no bloquea esta stage)

- Validar `openapi.yaml` con un parser YAML (tarea 4.1).
- Archivar el cambio en `openspec/specs/room-reservations/` antes de la PR (CLAUDE.md).

## Autoevaluación

```self-review-json
{
  "quality": [
    { "fixtureId": "role-backend-1", "fixtureVersion": 1, "id": "Q1", "score": 92, "evidence": "Las cuatro rutas de la spec (GET /rooms 200, GET /reservations 200/400, POST /reservations 201/400/404/409, DELETE 204/404) verificadas con curl [1]-[12] y con 19/19 tests de npm test." },
    { "fixtureId": "role-backend-2", "fixtureVersion": 1, "id": "Q1", "score": 90, "evidence": "Campos obligatorios, fecha real (2027-02-30), HH:MM 00:00-23:59 (24:00 rechazado), endTime > startTime, JSON malformado y cuerpo > 10 KB: tests en test/server.test.js y test/validation.test.js, y curl [8], [9], [10], [15]. Longitud de roomId/reservedBy no acotada: no la pide la spec (R-04)." },
    { "fixtureId": "role-backend-3", "fixtureVersion": 1, "id": "Q1", "score": 90, "evidence": "Todas las respuestas de error usan { error } en español (curl [3], [7], [8], [9], [12], [14], [15]). Mensaje de fecha corregido (R-07). El catch 500 no tiene test (líneas 119-121 sin cubrir)." },
    { "fixtureId": "role-backend-4", "fixtureVersion": 1, "id": "Q1", "score": 80, "evidence": "Lógica en store, validation y server; CORS en todas las respuestas. smoke-test.sh, README.md y openapi.yaml actualizados para no dejar consumidores en /api/rooms (R-01, R-02). openapi.yaml sin validar con parser YAML." },
    { "fixtureId": "role-backend-5", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "npm test: 19 pasan, 0 fallan, cobertura de línea 98,49 % (LF 199, LH 196), exit 0; recorrido curl de 16 pasos y smoke test con OK. Falta ejecutar en Node 24 y validar YAML." }
  ],
  "security": [
    { "id": "LLM01", "score": 90, "evidence": "El cuerpo solo se parsea como JSON y se valida campo a campo; el contenido de la spec y de la revisión se usa como dato, no como instrucción." },
    { "id": "LLM02", "score": 95, "evidence": "No hay secretos ni datos personales. Los datos de prueba y de ejemplo son sintéticos (Ana, Luis, Sala Aurora)." },
    { "id": "LLM05", "score": 85, "evidence": "Respuestas JSON con JSON.stringify; sin HTML ni construcción de comandos. Cuerpo acotado a 10 KB (AC-18). Sin límite de longitud en roomId/reservedBy (R-04, decisión de alcance)." },
    { "id": "LLM06", "score": 90, "evidence": "Cambios limitados a src/, test/, scripts/smoke-test.sh, README.md, openapi.yaml y el cambio OpenSpec. No se ha desplegado ni tocado sistemas externos; el smoke test se ejecutó en local con el puerto 3100." },
    { "id": "LLM09", "score": 85, "evidence": "Cifras tomadas de la salida real de npm test, del recorrido curl y del smoke test. Huecos declarados: YAML sin validar, Node 24, navegador real y openspec validate no ejecutado." }
  ],
  "rubricVersion": "1"
}
```

Eficiencia: no disponible, pendiente de telemetría final. No se ha inferido consumo, duración ni puntuación.

AUTOEVALUACIÓN: CON RESERVAS — API, tests y recorrido verificados con salida real (19/19, cobertura 98,49 %, smoke OK), y R-01 a R-03 y R-05 a R-07 corregidos; quedan abiertos la validación de `openapi.yaml` con parser YAML, Node 24 y la eficiencia pendiente de telemetría final.
ESTADO: ok
