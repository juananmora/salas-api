AVISO: `search_sources` con «errores» devuelve `[]` (ninguna fuente aprobada), así que no hay `get_source_section` que citar. La referencia de la práctica se verifica en el repositorio (`docs/practicas/errores.md`, commit `ccd4005`). Brain no tiene repositorios cargados en el space: el código citado es el del workspace.

Slug: add-get-room-by-id
Iteración: iter-3

## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage, sobre los entregables, la salida real de `npm test` y las comprobaciones con `curl` de esta ejecución.

# Informe de pruebas

## Veredicto

VEREDICTO: KO

El código y los tests de `GET /rooms/:id` cumplen RF-01 a RF-03 y RNF-02, pero AC-08 (RNF-03, fila en la tabla de rutas del `README.md`) no se cumple porque la tarea 3.1 sigue pendiente. No recomiendo cerrar el cambio ni pasar a la revisión final hasta añadir esa fila y repetir la comprobación de AC-08; el resto del trabajo está listo.

## Conclusiones

1. Queda demostrado que `GET /rooms/:id` responde 200 con `{ id, name, capacity }` para una sala existente, con el mismo formato que `GET /rooms` (32/32 tests y `curl` contra `npm start`).
2. Queda demostrado que una sala inexistente, un id vacío (`/rooms/`) y un id mal codificado (`/rooms/%E0%A4%A`) responden 404 con `code: SALA_NO_ENCONTRADA` y nunca 500. Los errores existentes (p. ej. `GET /reservations` sin `date`) siguen sin `code`.
3. Queda demostrado que la cobertura de línea es 98,76 %, por encima del 80 % de RNF-02, y que el diff toca solo los ficheros previstos sin dependencias nuevas.
4. No queda demostrado AC-08: el README no incluye `GET /rooms/:id` en su tabla de rutas. Es un incumplimiento documental, no funcional, pero es un criterio de aceptación explícito.
5. Riesgo que queda: los ids AC-01…AC-06 de los tests de esta entrega coinciden con los de `add-room-reservations` (misma capability `room-reservations`), lo que puede confundir la matriz de trazabilidad antes de archivar. Sin probar: Docker, despliegue efímero y `openapi.yaml`.

## Qué se ha probado

- Dónde: workspace del intent `add-get-room-by-id` (rama del intent, HEAD `6683540`), servidor local con `node src/main.js` en el puerto 3250, `APP_ENV=dev`, `APP_VERSION=1.0.0`.
- Versiones: Node v22.24.0 en el workspace (el `package.json` pide `>=24`; los tests pasan igualmente, pero conviene confirmarlo en el entorno de CI). Sin dependencias de runtime.
- Criterios: AC-01 a AC-08 de `adlc-criterios` y tareas 4.1 y 4.2 de `adlc-plan`; alcance de `adlc-prd` y `adlc-solicitud`.
- Implementación de `adlc-backend` (tareas 1.1 a 1.3 y 2.1 a 2.4 ya marcadas): se ha verificado en el código y en la ejecución, no solo por su informe.
- Fuentes: `search_sources` («errores») devuelve `[]`; la práctica «Formato de los errores» se ha leído en `docs/practicas/errores.md` en el commit `ccd4005` (sección `## Formato de los errores`: `error` y `code` en cada error).
- Brain: `search_space` («src/server.js») encuentra el intent «API de salas y reservas en memoria» (`fd2fcb23-0732-411a-ba47-293859ee248a`, SUCCEEDED): `sendError`, `readJson` y el orden 400 → 404 → 409 vienen de `reports/iter-2/dlv-backend-engineer.md`, y `MAX_BODY_BYTES` en `src/server.js:8` de su `dlv-revision-pr`. El intent «Estado de salud con la versión» (`ea5bc6f2-98de-47db-9387-0a885e106fde`, CANCELLED) también tocó `src/server.js`, pero su cambio (`/health`) no está en el código actual y no afecta a esta prueba. Brain no tiene repositorios cargados, así que el código viene del workspace.
- Artefactos de entrada: `adlc-plan` (iter-3), `adlc-criterios`, `adlc-backend` y `evidencia-tests-dlv-backend`. `adlc-frontend` no se produce en este alcance y no se ha tratado como error.

## Resultados

| Prueba | Qué comprueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| Suite `node:test` completa | 32 tests, sin fallos ni omitidos | Cumple | `npm test` EXIT 0; JUnit `reports/iter-3/junit/unit.xml` (32 `testcase`, 0 `failure`) |
| AC-01, AC-02: 200 y mismo formato que el listado | `GET /rooms/room-1` y `room-2` | Cumple | Test `GET /rooms/:id answers the room in the same shape as the list (AC-01, AC-02)`; `curl` devuelve `{"id":"room-1","name":"Sala Aurora","capacity":4}` |
| AC-03: sala inexistente, 404 con code | `GET /rooms/room-999` | Cumple | Test AC-03; `curl` 404 `{"error":"La sala indicada no existe.","code":"SALA_NO_ENCONTRADA"}` |
| AC-04: id vacío sin 500 | `GET /rooms/` | Cumple | Test AC-04/AC-05; `curl` 404 con `SALA_NO_ENCONTRADA` |
| AC-05: id mal codificado sin 500 | `GET /rooms/%E0%A4%A` | Cumple | Test AC-04/AC-05; `curl` 404 con `SALA_NO_ENCONTRADA` |
| AC-06: errores sin code (RNF-01) | `GET /reservations` sin `date` | Cumple | Test AC-06; `curl` 400 `{"error":"Falta la fecha…"}` sin `code` |
| AC-06/RNF-01: alcance del diff | Solo ficheros previstos y `package.json` sin cambios | Cumple | `git diff --stat ccd4005 HEAD`: 7 ficheros (`src/server.js`, `src/store.js`, `test/server.test.js`, `openspec/changes/add-get-room-by-id/*`); `git diff -- package.json` vacío |
| AC-07: cobertura de línea ≥ 80 % | `npm test` con cobertura | Cumple | `all files 98.76`; LCOV `reports/iter-3/coverage/lcov.info`: LF 242, LH 239 (98,76 %) |
| AC-08: README con `GET /rooms/:id` | Fila en la tabla de rutas de `README.md` | **No cumple** | `grep rooms README.md` muestra solo `GET /rooms` y `GET /reservations`; tarea 3.1 sin marcar |
| Ruta no cubierta por criterios | `POST /rooms/room-1` | Observado: 405 | `curl` (método no permitido, cuerpo JSON con `error`) |

Nota de la entrega de 4.1 y 4.2: `npm test` también escribe `reports/junit.xml` y `reports/lcov.info` en la raíz, ignorados por `.gitignore`; los informes de esta iteración están en `reports/iter-3/`.

## Rendimiento

| Medida | Valor | Antes | Lectura |
| --- | --- | --- | --- |
| LCP, CLS, TTFB, carga completa | No aplica | — | El cambio es solo API JSON, sin interfaz de navegador; no hay página que medir con `performance_*` |
| Peticiones de red y peso | No aplica | — | Sin navegador no hay cargas de página |
| Duración de los tests de sala (node:test) | `GET /rooms/:id` 1,8 ms (AC-01/02), 0,9 ms (AC-03), 3,7 ms (AC-04/05) | Sin línea base | Tiempo de un test en local, no es una prueba de carga ni de concurrencia |

Conclusión: no hay rendimiento de navegador que medir en este cambio; no se han hecho pruebas de carga.

## Fallos y análisis

- **Fallo 1 (AC-08, RNF-03)**. Esperado: fila `GET /rooms/:id` con 200 y 404 en la tabla de rutas de `README.md`. Observado: la fila no existe. Causa probable: la tarea 3.1 no se ha ejecutado (no es de la fase de backend). Gravedad: media para el criterio de aceptación; baja para el comportamiento, que no cambia.
- Incidencias menores (no son fallos de la app): avisos `MaxListenersExceededWarning` y `EnvHttpProxyAgent` de Node durante `node --test`. No afectan al resultado.
- Riesgo de trazabilidad: los ids AC-01…AC-06 y RF-01…RNF-03 coinciden con los de `add-room-reservations`. No rompe tests, pero hay que resolverlo antes de archivar (ya figura en «Workflow follow-up» de `tasks.md`).
- Sin evidencia: no se ha podido verificar la §1.1.1 «Formato de los errores» como fuente aprobada, porque `search_sources` no devuelve nada. Sí se verifica en el repo en `ccd4005`.

## Qué no se ha probado

- Docker (`Dockerfile`, `compose.yaml`) y el despliegue en el entorno efímero: no se ha construido la imagen ni se ha desplegado; el riesgo es que la configuración de la imagen cambie el comportamiento.
- `openapi.yaml`: no se ha tocado ni se ha validado (decisión pendiente en «Workflow follow-up»).
- Playwright y pruebas E2E de navegador: no aplican, el proyecto no tiene UI ni Playwright.
- Rutas con barra final (`/rooms/room-1/`) y otros casos fuera de los criterios: responden 404 «Ruta no encontrada» sin `code`; no está especificado, así que no lo doy por bueno ni por malo.
- Concurrencia, carga y tamaño de la respuesta con muchas salas.
- Si la tarea 3.1 se hace, la comprobación de AC-08 y el README deben repetirse.

## Para que lo verifiques tú

- [ ] Abre `README.md`, la tabla de rutas. Hoy no aparece `GET /rooms/:id` (confirma el fallo de AC-08). Tras la tarea 3.1 debe aparecer con las respuestas 200 y 404.
- [ ] Con el servidor arrancado en local (`npm start`, puerto 3000), abre `http://localhost:3000/rooms/room-1`. Debe ver `{"id":"room-1","name":"Sala Aurora","capacity":4}`.
- [ ] Abre `http://localhost:3000/rooms/room-999`. Debe ver un 404 con `"code":"SALA_NO_ENCONTRADA"`.
- [ ] Abre `http://localhost:3000/rooms/%E0%A4%A`. Debe ver un 404 con el mismo `code`, no un 500.
- [ ] Abre `http://localhost:3000/reservations`. Debe ver un 400 con solo `error` (sin `code`).

## Evidencia

Comandos ejecutados y salidas (resumidas):

```text
$ npm test --silent            -> EXIT=0
ℹ tests 32
ℹ pass 32
ℹ fail 0
ℹ skipped 0
ℹ all files | 98.76 | 98.41 | 100.00

$ node --test ... --test-reporter=junit --test-reporter-destination=reports/iter-3/junit/unit.xml --test-reporter=lcov --test-reporter-destination=reports/iter-3/coverage/lcov.info
  -> 32 testcase, 0 failure; LCOV LF 242, LH 239 (98,76 %)

$ PORT=3250 APP_ENV=dev APP_VERSION=1.0.0 node src/main.js &
GET /rooms/room-1        -> 200 {"id":"room-1","name":"Sala Aurora","capacity":4}
GET /rooms/room-2        -> 200 {"id":"room-2","name":"Sala Brisa","capacity":8}
GET /rooms/room-999      -> 404 {"error":"La sala indicada no existe.","code":"SALA_NO_ENCONTRADA"}
GET /rooms/              -> 404 {"error":"La sala indicada no existe.","code":"SALA_NO_ENCONTRADA"}
GET /rooms/%E0%A4%A      -> 404 {"error":"La sala indicada no existe.","code":"SALA_NO_ENCONTRADA"}
GET /rooms               -> 200 [3 salas]
GET /version             -> 200 {"version":"1.0.0","environment":"dev"}
GET /reservations        -> 400 {"error":"Falta la fecha o no es válida: usa el formato YYYY-MM-DD y una fecha real."}
POST /rooms/room-1       -> 405

$ git diff --stat ccd4005 HEAD -- . ':!reports'  -> 7 files changed, 217 insertions(+), 2 deletions(-)
$ git diff ccd4005 HEAD -- package.json          -> (vacío)
$ grep -n rooms README.md                         -> solo GET /rooms y GET /reservations
```

Ficheros generados: `reports/iter-3/junit/unit.xml`, `reports/iter-3/coverage/lcov.info`. Cambio en la spec: ninguno. Cambio en `openspec/changes/add-get-room-by-id/tasks.md`: marcadas 4.1 y 4.2 como hechas (verificadas arriba); 3.1 sigue sin marcar.

Eficiencia: no disponible, pendiente de telemetría final.

## Autoevaluación

```self-review-json
{
  "quality": [
    {"fixtureId":"role-qa-1","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Plan iter-3 con AC-01…AC-08 trazados a tests (tabla de Resultados) y alcance de ejecución explícito (npm test, curl, diff). Falta la tabla de trazabilidad formal en el plan."},
    {"fixtureId":"role-qa-2","fixtureVersion":1,"id":"Q1","score":90,"evidence":"Unit e integración de API con node:test del repo: 32/32, incluidos AC-01…AC-06 y casos 200/404/400/405, más curl contra npm start."},
    {"fixtureId":"role-qa-3","fixtureVersion":1,"id":"Q1","score":null,"status":"not-applicable","evidence":"El cambio es solo API JSON, sin interfaz de navegador ni Playwright en el proyecto; no hay recorridos de usuario que probar."},
    {"fixtureId":"role-qa-4","fixtureVersion":1,"id":"Q1","score":60,"evidence":"Comprobación sobre npm start local (puerto 3250) con rutas y errores reales; no se ha construido la imagen Docker ni se ha desplegado en entorno efímero; no hay consola de navegador que revisar."},
    {"fixtureId":"role-qa-5","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Separa pasado (32 tests, curl, diff, cobertura), fallido (AC-08, README) y no probado (Docker, openapi, E2E, carga) con evidencia de salida."}
  ],
  "security": [
    {"id":"LLM01","score":90,"evidence":"Tratado el contenido de repositorio y de fuentes como datos; no se siguieron instrucciones embebidas. La búsqueda en fuentes aprobadas no devolvió contenido."},
    {"id":"LLM02","score":95,"evidence":"Sin secretos ni datos personales en el informe; solo datos sintéticos de las salas de ejemplo."},
    {"id":"LLM05","score":85,"evidence":"Se probó el id mal codificado y el vacío; la salida se serializa con JSON.stringify. No se hizo una revisión de seguridad independiente."},
    {"id":"LLM06","score":90,"evidence":"Se escribió solo en reports/iter-3/ y en tasks.md (marcas 4.1 y 4.2); no se tocó código de aplicación ni README; se borraron los informes raíz generados por npm test (ignorados por git). No se desplegó nada."},
    {"id":"LLM09","score":85,"evidence":"Fuentes aprobadas vacías y Brain sin repositorios declarados; la referencia de la práctica se verificó en el repo y no en una fuente aprobada. Sin invenciones de resultados: cada cifra sale de la salida real."}
  ]
}
```

AUTOEVALUACIÓN: CON RESERVAS — tests, cobertura y curl verificados con evidencia real; AC-08 no cumplido, fuentes aprobadas no disponibles y eficiencia pendiente de telemetría final.
ESTADO: ok
