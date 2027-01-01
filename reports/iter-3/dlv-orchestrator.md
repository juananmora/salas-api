## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage, sobre los artefactos y la evidencia ya producidos (no se re-ejecutó build ni tests).

AVISO: `search_sources` con «errores» y con «error» devuelve `[]` (ninguna fuente aprobada), así que no hay `get_source_section` que citar. La referencia disponible es el propio repositorio: `docs/practicas/errores.md`, sección «Formato de los errores», commit `ccd40057300c928bb2dd2a2adb3d99b26fd6d165` («docs: prácticas de errores de la API (fuente de prueba)»). Comprobado: ese documento no contiene ningún §1.1.1 (0 coincidencias), así que la cita del PRD y del plan no es verificable.

Slug: add-get-room-by-id
Iteración: iter-3

## Resumen

- Entregable: `GET /rooms/:id` en `src/server.js` y `findRoom` (copia) en `src/store.js`, con tests en `test/server.test.js` y la fila de ruta en `README.md`. Tareas 1.1–4.2 de `tasks.md` marcadas `[x]`.
- Rama del intent frente a la base `ccd4005`: 4 ficheros (`README.md`, `src/server.js` +24/−1, `src/store.js` +5/−1, `test/server.test.js` +35). `package.json`, `package-lock.json` y `openspec/specs/` sin cambios.
- Tests: `npm test` con 32 pass / 0 fail y cobertura de línea 98,76 %, según la salida real registrada por QA en `reports/iter-3/dlv-qa-engineer.md` y en `dlv-informe-tests`. No lo he vuelto a ejecutar en esta stage.
- Revisión independiente (`dlv-review-api`) y seguridad (`dlv-seguridad-api`): OK en ambas, con hallazgos menores no bloqueantes.
- Brain (`search_space` «src/server.js»): encuentra el intent «API de salas y reservas en memoria» (`fd2fcb23-0732-411a-ba47-293859ee248a`, SUCCEEDED), que introdujo `GET /rooms` y `MAX_BODY_BYTES`; y «Estado de salud con la versión» (`ea5bc6f2-98de-47db-9387-0a885e106fde`, CANCELLED), que tocó `src/server.js` sin efecto en esta rama. El grafo no reportó estado degradado. `get_related_intents` no se ha llamado.
- No archivo el cambio OpenSpec ni toco `openspec/specs/`: eso corresponde a la stage «Archivar la spec», tras la aprobación de la PR por una persona.

## Criterios y evidencia

| Requisito (PRD) | Qué exige | Resultado | Evidencia |
| --- | --- | --- | --- |
| RF-01 | 200 con `{ id, name, capacity }` para sala existente | Cumple | Test «GET /rooms/:id answers the room in the same shape as the list (AC-01, AC-02)»; `curl /rooms/room-1` → 200 (QA) |
| RF-02 | 404 con `error` en español y `code: SALA_NO_ENCONTRADA` | Cumple | Test AC-03; `curl /rooms/room-999` → 404 con `code` (QA) |
| RF-03 | Id vacío o mal codificado → 404, nunca 500 | Cumple | Tests AC-04/AC-05 con `/rooms/` y `/rooms/%E0%A4%A`; `try/catch` en `decodeURIComponent` (`src/server.js`, revisado por seguridad) |
| RNF-01 | Cambio acotado a `src/server.js` y `src/store.js`; sin dependencias nuevas | Cumple | `git diff --stat ccd4005 HEAD` lista 4 ficheros, `package.json` fuera; revisión independiente OK |
| RNF-02 | Tests `node:test`, `npm test` verde, cobertura ≥ 80 % | Cumple, con matiz | 32/32 y 98,76 % según QA; Node 22.24.0 usado, el proyecto pide Node 24 (no probado) |
| RNF-03 | README con `GET /rooms/:id` (200 y 404) | Cumple | `README.md` línea 8 |

Los errores existentes (p. ej. `GET /reservations` sin `date`) siguen sin `code` (test AC-06).

## Pendiente

- Cita §1.1.1 inexistente en el PRD, el plan y los criterios: corregirla antes de archivar (referencia correcta: `docs/practicas/errores.md` @`ccd4005`, sección «Formato de los errores»).
- `openapi.yaml` no documenta la ruta nueva (fuera de alcance por defecto; decisión humana).
- Colisión de ids RF-01…RNF-03 con el cambio `add-room-reservations` (capability `room-reservations`): resolver antes de archivar.
- `npm test` con Node 24 y la imagen Docker no se han ejecutado.
- Fuentes aprobadas: ninguna encontrada para «errores».

## Cómo probarlo

1. `npm test` → `pass 32`, `fail 0`, cobertura `all files` ≥ 80 %.
2. `npm start` y abrir `http://localhost:3000/rooms/room-1` → `{"id":"room-1","name":"Sala Aurora","capacity":4}`.
3. `http://localhost:3000/rooms/room-999` y `http://localhost:3000/rooms/%E0%A4%A` → 404 con `code: SALA_NO_ENCONTRADA`.
4. Revisar la fila `GET /rooms/:id` en `README.md`.

```self-review-json
{
  "quality": [
    {"fixtureId":"role-adlcOrchestration-1","fixtureVersion":1,"id":"Q1","score":null,"status":"not-applicable","evidence":"La interpretación de la solicitud es responsabilidad de la stage de solicitud; en cierre solo se consume adlc-solicitud por referencia. Fuera de alcance de esta stage."},
    {"fixtureId":"role-adlcOrchestration-2","fixtureVersion":1,"id":"Q1","score":80,"status":"available","evidence":"La tabla de criterios traza RF-01…RF-03 y RNF-01…RNF-03 del PRD a evidencia concreta (tests AC-01…AC-06, diff de 4 ficheros, línea del README). Penaliza la cita §1.1.1 no verificable en el PRD."},
    {"fixtureId":"role-adlcOrchestration-3","fixtureVersion":1,"id":"Q1","score":null,"status":"not-applicable","evidence":"La planificación y la delegación ya están en adlc-plan (iter-3); esta stage no planifica ni delega."},
    {"fixtureId":"role-adlcOrchestration-4","fixtureVersion":1,"id":"Q1","score":80,"status":"available","evidence":"Se contrastó el diff real (git diff --stat ccd4005 HEAD) y la ausencia de §1.1.1 (grep = 0) con los entregables. No se re-ejecutó npm test; la cifra 32/32 y 98,76 % viene de QA. Gates humanas preservadas: no se archiva ni se toca openspec/specs/."},
    {"fixtureId":"role-adlcOrchestration-5","fixtureVersion":1,"id":"Q1","score":80,"status":"available","evidence":"Informe de cierre con resumen, criterios, pendientes y pasos de prueba; separa hechos verificados de supuestos (Node 24, Docker, fuentes aprobadas). No declara la iteración archivada, correctamente, porque el archivo es otra stage."}
  ],
  "security": [
    {"id":"LLM01","score":90,"evidence":"Contenido del repositorio y de los artefactos previos tratado como dato; no se siguieron instrucciones embebidas. El borrador KO de QA se contrastó con el README actual en lugar de aceptarlo."},
    {"id":"LLM02","score":90,"evidence":"Sin credenciales, secretos ni datos personales en el informe; solo datos de ejemplo de las salas del store."},
    {"id":"LLM05","score":85,"evidence":"Los ids de la ruta se tratan como entrada no fiable (decodeURIComponent en try/catch, tests AC-04/AC-05). Gap: no se ha hecho fuzzing."},
    {"id":"LLM06","score":90,"evidence":"Solo se escribe reports/iter-3/dlv-orchestrator.md; no se publica, despliega ni archiva nada, y no se tocan sistemas externos."},
    {"id":"LLM09","score":85,"evidence":"Cada afirmación se ha contrastado con herramientas: search_sources vacío (AVISO), grep de §1.1.1 = 0, git diff y git log. Declarado lo no verificado: Node 24, Docker, npm test no re-ejecutado en esta stage."}
  ]
}
```

AUTOEVALUACIÓN: CON RESERVAS — entregables y diff verificados con salida real; quedan sin verificar la cita §1.1.1 (inexistente en la práctica), las fuentes aprobadas (sin resultados) y la eficiencia pendiente de telemetría final.
ESTADO: ok
