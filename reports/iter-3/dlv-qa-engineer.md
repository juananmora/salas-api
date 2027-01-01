AVISO: `search_sources` con «errores» devuelve `[]` (ninguna fuente aprobada), así que no hay `get_source_section` que citar. La práctica se ha verificado en el propio repositorio: `docs/practicas/errores.md`, sección «## Formato de los errores», commit `ccd40057300c928bb2dd2a2adb3d99b26fd6d165` («docs: prácticas de errores de la API (fuente de prueba)»). Ese documento no numera ninguna §1.1.1: la referencia «§1.1.1» que citan el plan y los criterios no se puede comprobar. Brain (`search_space`) no devuelve estado de grafo no disponible; el código citado es el del workspace.

Slug: add-get-room-by-id
Iteración: iter-3

## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage, sobre los entregables, la salida real de `npm test` y las comprobaciones con `curl` de esta ejecución.

# Informe de pruebas

## Veredicto

VEREDICTO: OK

Recomiendo seguir adelante: los 8 criterios AC-01…AC-08 tienen test o comprobación manual y pasan, con 32/32 tests y cobertura de línea de 98,76 %. Queda pendiente la verificación con Node 24 (el workspace usa Node 22.24.0) y el problema de la cita §1.1.1 (ver «Fallos y análisis»).

## Conclusiones

1. Queda demostrado que `GET /rooms/:id` responde 200 con `{ id, name, capacity }` para una sala existente, con el mismo formato que `GET /rooms` (tests «GET /rooms/:id answers the room in the same shape as the list (AC-01, AC-02)» y `curl` contra `node src/main.js`: `room-1` y `room-2` devuelven 200).
2. Queda demostrado que una sala inexistente (`/rooms/room-999`), un id vacío (`/rooms/`) y un id mal codificado (`/rooms/%E0%A4%A`) responden 404 con `code: SALA_NO_ENCONTRADA` y nunca 500 (test AC-03, test AC-04/AC-05 y `curl`). Los errores existentes (`GET /reservations` sin `date`) siguen sin `code` (test AC-06).
3. Queda demostrado que `npm test` termina con código 0, 32 tests en verde y cobertura de línea de 98,76 % (`server.js` 98,03 %, `store.js` y `validation.js` 100 %). La cobertura cumple el umbral de 80 %.
4. No queda demostrado contra Node 24 (la imagen `Dockerfile` y `engines` piden Node 24; aquí se ejecutó Node 22.24.0) ni contra un entorno desplegado. El riesgo residual es bajo: la ruta usa APIs estables de Node, pero conviene repetir `npm test` en Node 24.
5. La cita normativa del formato de error no está verificada: el documento del repositorio no tiene §1.1.1. El código se sostiene en el propio documento (`error` + `code`), así que el riesgo es documental, no funcional.

## Qué se ha probado

- Dónde: workspace local `/data/tmp/aidlc-mock-workspaces/375bf0ff-72d2-48dd-afbc-b7c0c3efdd3d`, rama del intent (working tree con los commits de la stage). Servidor arrancado con `node src/main.js` en el puerto 3917, parado después.
- Versiones: Node v22.24.0 (el proyecto exige `>=24`); sin dependencias de runtime; runner `node:test`.
- Criterios: AC-01 a AC-08 de `adlc-criterios`; tareas 2.1 a 2.4 y 4.1 a 4.2 de `adlc-plan`.
- Recorridos: lectura de sala, lectura de sala inexistente, id vacío, id mal codificado, error sin `code` en otra ruta, y la ruta `/rooms/room-1/extra` (no es `/rooms/:id`; responde `Ruta no encontrada.` sin `code`, correcto).
- Brain: `search_space` con `src/server.js` devuelve el intent «API de salas y reservas en memoria» (`fd2fcb23-0732-411a-ba47-293859ee248a`, SUCCEEDED), que introdujo `GET /rooms` y `MAX_BODY_BYTES`; el intent «Estado de salud con la versión» (`ea5bc6f2-98de-47db-9387-0a885e106fde`, CANCELLED) también tocó `src/server.js` sin efecto en esta rama; y el informe `reports/iter-2/dlv-orchestrator.md`. Ninguno cambia el resultado de esta stage.

## Resultados

| Prueba | Qué comprueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| AC-01, AC-02: sala existente | 200 con `{ id, name, capacity }` y mismo formato que el listado | OK | `npm test`: «GET /rooms/:id answers the room in the same shape as the list (AC-01, AC-02)»; `curl /rooms/room-1` → `{"id":"room-1","name":"Sala Aurora","capacity":4} [HTTP 200]` |
| AC-03: id inexistente | 404 con `error` en español y `code: SALA_NO_ENCONTRADA` | OK | test «…unknown room answers 404… (AC-03)»; `curl /rooms/room-999` → `{"error":"La sala indicada no existe.","code":"SALA_NO_ENCONTRADA"} [HTTP 404]` |
| AC-04, AC-05: id vacío o mal codificado | 404 y nunca 500 | OK | test «…empty or malformed id answers 404 and never 500»; `curl /rooms/` y `curl /rooms/%E0%A4%A` → ambos `[HTTP 404]` con `code` |
| AC-06: errores sin `code` | Otras rutas de error mantienen su cuerpo `{ error }` | OK | test «errors without a code keep their body…»; `curl /reservations` → `{"error":"Falta la fecha…"} [HTTP 400]` sin `code` |
| AC-07, RNF-02: suite y cobertura | Todos los tests en verde y línea ≥ 80 % | OK | `npm test` exit 0; `tests 32 / pass 32 / fail 0`; cobertura 98,76 % |
| AC-08, RNF-03: README | Fila `GET /rooms/:id` con 200 y 404 | OK | `README.md` línea 8: «`GET /rooms/:id` | that room (200); 404 with `code: SALA_NO_ENCONTRADA`…» |
| RNF-01 / AC-06 de la spec: ficheros y dependencias | Código solo en `src/server.js` y `src/store.js`; `package.json` sin cambios | OK | `git diff --stat HEAD -- src test package.json README.md` vacío; en los commits de la iteración, `package.json` no aparece; `package.json` sin `dependencies` |

## Rendimiento

| Medida | Valor | Antes | Lectura |
| --- | --- | --- | --- |
| Duración de la suite `node:test` | 129,5 ms (32 tests) | no hay línea base | Solo una medida de la suite en local; no mide latencia de red ni de producción |
| LCP, CLS, TTFB, carga completa, peticiones | no aplica | no aplica | El cambio es solo API JSON sin interfaz de navegador; no se ha usado `performance_*` ni `chrome-devtools` porque no hay página que medir |

## Fallos y análisis

- **Fallo de la ejecución anterior (obsoleto):** el borrador previo de este informe daba KO porque faltaba la fila de `README.md` (AC-08). La fila existe en el `README.md` actual (commit `7714378`, tarea 3.1 marcada). El KO queda sustituido por este informe.
- **Discrepancia de fuente (no funcional):** la referencia «Prácticas de Salas (prueba #71) v1 @ccd4005 §1.1.1» del plan y de los criterios no coincide con el documento del repositorio (`docs/practicas/errores.md`, commit `ccd40057300c928bb2dd2a2adb3d99b26fd6d165`, sección «Formato de los errores», sin numeración §1.1.1). Gravedad: baja; el comportamiento (`error` + `code`) sí está en ese documento. Acción: corregir la cita en plan y criterios antes de archivar.
- **Incidencias menores:** `npm test` imprime avisos de Node (`EnvHttpProxyAgent is experimental`, `MaxListenersExceededWarning` por 11 listeners en `TestsStream`). No fallan la suite. Gravedad: baja, ajena a este cambio.
- **Fallo de un test:** ninguno en la ejecución de esta stage.

## Qué no se ha probado

- Node 24 (la versión de `engines` y del `Dockerfile`): solo Node 22.24.0. Riesgo: bajo; repetir `npm test` con Node 24 antes de la release.
- Imagen Docker y entorno desplegado (`scripts/smoke-test.sh`): no se ejecutaron; el spec no lo pide para este cambio. Riesgo: despliegue sin comprobar.
- Interfaz de navegador, consola y rendimiento de página: no aplica (API sin interfaz).
- `openapi.yaml` no documenta la ruta nueva (fuera de alcance, según la tarea de seguimiento del plan). Riesgo: contrato desalineado con la API real.
- Colisión de ids RF-01…RNF-03 con `add-room-reservations`: pendiente de decisión antes de archivar (tarea de seguimiento del plan).

## Para que lo verifiques tú

- [ ] En una terminal del workspace, ejecutar `npm test`. Debe terminar sin errores con `pass 32` y cobertura `all files | 98.76`.
- [ ] Arrancar el servicio con `npm start` y abrir `http://localhost:3000/rooms/room-1`. Debe ver `{"id":"room-1","name":"Sala Aurora","capacity":4}`.
- [ ] Abrir `http://localhost:3000/rooms/room-999`. Debe ver `{"error":"La sala indicada no existe.","code":"SALA_NO_ENCONTRADA"}`.
- [ ] Abrir `http://localhost:3000/rooms/%E0%A4%A`. Debe ver el mismo 404 y no un error de servidor.
- [ ] Abrir `README.md` y comprobar que la tabla de rutas tiene la fila `GET /rooms/:id`.
- [ ] Abrir `docs/practicas/errores.md` y comprobar que no hay ningún §1.1.1 (la cita del plan está mal).

## Evidencia

Comando: `npm test` (script del `package.json`: `node --test --experimental-test-coverage --test-coverage-exclude=test/** ... --test-reporter=junit ... --test-reporter=lcov ...`). Salida, resumen:

```
✔ health and version
✔ GET /rooms lists the three sample rooms
✔ GET /rooms/:id answers the room in the same shape as the list (AC-01, AC-02)
✔ GET /rooms/:id for an unknown room answers 404 with a Spanish error and code (AC-03)
✔ GET /rooms/:id with an empty or malformed id answers 404 and never 500 (AC-04, AC-05)
✔ errors without a code keep their body: only room-not-found carries one (AC-06)
… (32 tests)
ℹ tests 32
ℹ pass 32
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ duration_ms 129.525905
ℹ file           | line % | branch % | funcs % | uncovered lines
ℹ  server.js     |  98.03 |    97.18 |  100.00 | 149-151
ℹ  store.js      | 100.00 |   100.00 |  100.00 |
ℹ  validation.js | 100.00 |   100.00 |  100.00 |
ℹ all files      |  98.76 |    98.41 |  100.00 |
exit code: 0
```

Informes generados por esa ejecución: `reports/iter-3/junit/unit.xml` (32 `<testcase>`, 0 `<failure>`) y `reports/iter-3/coverage/lcov.info` (`SF:src/server.js`, `SF:src/store.js`, `SF:src/validation.js`).

Comprobación en vivo (`node src/main.js`, puerto 3917): `/rooms/room-1` 200; `/rooms/room-2` 200; `/rooms/room-999` 404 con `code`; `/rooms/` 404 con `code`; `/rooms/%E0%A4%A` 404 con `code`; `/rooms/room-1/extra` 404 `Ruta no encontrada.` sin `code`; `/reservations` 400 sin `code`.

```self-review-json
{
  "quality": [
    {"fixtureId":"role-qa-1","fixtureVersion":1,"id":"Q1","score":85,"status":"available","evidence":"Plan con trazabilidad criterio→test en el informe («Resultados»: AC-01…AC-08 → test o curl) y alcance de ejecución explícito («Qué se ha probado»). Penalización: el plan no enlaza las tareas 1.x (código) con los tests de forma exhaustiva."},
    {"fixtureId":"role-qa-2","fixtureVersion":1,"id":"Q1","score":90,"status":"available","evidence":"Cubre el comportamiento de la API con el framework del repositorio (node:test, 32 tests en test/server.test.js) y pruebas de integración HTTP contra createApp; salida real en «Evidencia»."},
    {"fixtureId":"role-qa-3","fixtureVersion":1,"id":"Q1","score":null,"status":"not-applicable","evidence":"El cambio es solo una API JSON sin interfaz de navegador; no hay rutas de navegador ni flujos de usuario que probar con Playwright. Se declara en «Qué no se ha probado»."},
    {"fixtureId":"role-qa-4","fixtureVersion":1,"id":"Q1","score":60,"status":"available","evidence":"Docker y despliegue no se ejecutaron porque el spec no los exige (no aplica como requisito); sí se arrancó el servidor con node src/main.js y se comprobaron rutas reales con curl. Sin comprobación de consola de navegador (no aplica). Puntuación parcial: falta Node 24 y la imagen."},
    {"fixtureId":"role-qa-5","fixtureVersion":1,"id":"Q1","score":90,"status":"available","evidence":"El informe separa aprobado (32 pass, 0 fail), no ejecutado (Node 24, Docker, UI) y la discrepancia documental (§1.1.1), con salidas reales en «Evidencia»."}
  ],
  "security": [
    {"id":"LLM01","score":90,"evidence":"El contenido del repositorio (CLAUDE.md, docs, README, reports previos) se trató como dato; ninguna instrucción embebida cambió la tarea. Se ignoró el borrador previo de reports/iter-3 en cuanto a su veredicto KO, comprobándolo contra el README actual."},
    {"id":"LLM02","score":90,"evidence":"Sin secretos ni datos personales en el informe; los datos son las salas de ejemplo del store. Sin credenciales consultadas ni expuestas."},
    {"id":"LLM05","score":85,"evidence":"Se comprobó que el id mal codificado (%E0%A4%A) y el vacío no llegan a 500 (try/catch en decodeURIComponent; tests AC-04/AC-05 y curl). No se probaron otras entradas ni inyección de cabeceras; gap: fuzzing no ejecutado."},
    {"id":"LLM06","score":85,"evidence":"Se escribió solo reports/iter-3/ (informe, junit y lcov); se arrancó el servidor en un puerto local (3917) y se paró; se borraron reports/junit.xml y reports/lcov.info generados por mi npm test. No se desplegó ni se tocó otro sistema."},
    {"id":"LLM09","score":80,"evidence":"Cada resultado proviene de la salida real de npm test y curl de esta ejecución. Declarado: search_sources devolvió [] (no hay cita aprobada), §1.1.1 no existe en el documento del repo, Node 22 en vez de 24. No se inventan métricas de rendimiento."}
  ]
}
```

AUTOEVALUACIÓN: CON RESERVAS — tests 32/32 y cobertura 98,76 % verificados con salida real; quedan sin verificar Node 24, la imagen Docker, la cita §1.1.1 (no existe en la práctica del repo) y la eficiencia pendiente de telemetría final.
ESTADO: ok
