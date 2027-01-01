# Informe de pruebas

## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final del informe, sobre la evidencia real de esta ejecución (sin repetir tests ni builds).

# Informe de pruebas

Slug: add-room-reservations
Iteración: iter-1

## Veredicto

VEREDICTO: KO

No recomiendo avanzar todavía: el comportamiento de la API cumple los criterios AC-01 a AC-17 (18/18 tests y recorrido curl correctos), pero `scripts/smoke-test.sh` (tarea 5.2) falla porque sigue llamando a `/api/rooms`. Hay que completar 4.1 y 4.2 y volver a ejecutar 5.2.

## Conclusiones

1. **Queda demostrado el comportamiento de la API**: los 18 tests de `npm test` pasan (0 fallos, 0 omitidos) y cubren AC-01 a AC-17. El recorrido con curl contra `npm start` en localhost:3000 confirma los códigos 200, 201, 204, 400, 404 y 409 en los pasos descritos en la tabla de resultados.
2. **Queda demostrada la cobertura de línea**: 98,36 % (LH 180 / LF 183), por encima del 80 % que exige RNF-02.
3. **No queda demostrado el arranque del release**: el smoke test falla (`/api/rooms` responde 404). El script no puede pasar hasta que se haga la tarea 4.2; es un fallo de un artefacto pendiente, no de la API.
4. **Riesgo que queda**: el entorno tiene Node 22.24.0 y el proyecto exige Node >=24 (`engines`); no se ha comprobado en Node 24. También faltan la documentación (`README.md` y `openapi.yaml` siguen con `/api/rooms`) y un límite de tamaño del cuerpo JSON, que la spec no pide.
5. **Discrepancia en la evidencia del backend**: el artefacto `evidencia-tests-dlv-backend` indica «0 tests», pero el JUnit generado en esta ejecución tiene 18 `testcase` y 0 fallos. Este informe usa los valores de este JUnit.

## Qué se ha probado

- **Dónde**: rama de trabajo del intent en el workspace local (no hay despliegue ni entorno efímero). API en `http://localhost:3000` arrancada con `npm start` (`node src/main.js`).
- **Versiones**: Node v22.24.0 (el proyecto pide >=24, no comprobado); sin dependencias de runtime ni de desarrollo (`package.json` sin `dependencies`; `git diff -- package.json` sin cambios).
- **Criterios**: AC-01 a AC-17 de `adlc-criterios`, y recorrido de integración de la tarea 5.1 del plan.
- **Cobertura de criterios con tests**:
  - AC-01 (GET /rooms), AC-02 (día con todas las salas), AC-04 (creación), AC-05 (400 de datos y horas), AC-06 (404 sala), AC-07 (409 solape), AC-08 (consecutivas y salas distintas), AC-09 y AC-10 (anulación), AC-11 (errores JSON), AC-12 y AC-13 (CORS y preflight), AC-16 (fecha imposible), AC-17 (JSON malformado): `test/server.test.js` y `test/validation.test.js`.
  - AC-03 (fecha ausente o no válida en GET): `test/server.test.js`, caso «GET /reservations without a valid date».
  - AC-14 (sin dependencias nuevas) y AC-15 (suite verde y cobertura): comprobados por la salida de `npm test` y `git diff`, no por un test de código.

## Resultados

| Prueba | Qué comprueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| `npm test` (node:test, unit + API) | AC-01 a AC-17 y validadores | OK: 18 pasan, 0 fallan, 0 omitidos | `reports/iter-1/junit/unit.xml` (18 testcase, 0 failure) |
| Cobertura de línea | RNF-02, ≥ 80 % | OK: 98,36 % (LF 183, LH 180) | `reports/iter-1/coverage/lcov.info` |
| Recorrido curl, paso 1 | GET /rooms → 200 con 3 salas y CORS | OK | Salida de `curl` en Evidencia |
| Recorrido curl, pasos 2-3 | Crear reserva → 201 y aparece al consultar su día → 200 | OK | Salida de `curl` en Evidencia |
| Recorrido curl, paso 4 | Solape misma sala → 409 | OK | Salida de `curl` en Evidencia |
| Recorrido curl, pasos 5-6 | Consecutiva y misma hora en otra sala → 201 | OK | Salida de `curl` en Evidencia |
| Recorrido curl, pasos 7-9 | Anular → 204 sin cuerpo; anular de nuevo → 404; hora libre → 201 | OK | Salida de `curl` en Evidencia |
| Recorrido curl, pasos 10-14 | 400 (fecha ausente, fecha imposible, fin ≤ inicio, JSON malformado) y 404 (sala inexistente) | OK | Salida de `curl` en Evidencia |
| Recorrido curl, paso 15 | OPTIONS → 204 con cabeceras CORS | OK | Salida de `curl` en Evidencia |
| Recorrido curl, paso 16 | `/api/rooms` retirado → 404 con `{ error }` | OK | Salida de `curl` en Evidencia |
| `scripts/smoke-test.sh` con `APP_VERSION=1.0.0` (tarea 5.2) | Arranque del release en el script de despliegue | **FALLA**: exit 1 en `curl ... /api/rooms` (script sin actualizar, tarea 4.2 pendiente) | Salida en Evidencia |

Capturas: no aplican (no hay interfaz de navegador).

## Rendimiento

| Medida | Valor | Antes | Lectura |
| --- | --- | --- | --- |
| LCP, CLS, TTFB, carga completa | No aplica | No aplica | El cambio es solo API; no hay página que medir con `performance_*`. |
| Peticiones y peso de red | No medido | No aplica | No hay navegador. |
| Duración de los tests | 109,7 ms en total; de 0,06 ms a 11,6 ms por test | No aplica | Es solo la duración de los tests en local, no una prueba de carga ni de latencia de producción. |

No hay datos de rendimiento que concluir.

## Fallos y análisis

**Fallo 1: smoke test (tarea 5.2), gravedad alta para el paso de release, no para la API.**
- Se esperaba: `Smoke test of salas-api 1.0.0 in local: OK`.
- Pasó: el script arranca la app, `/health` y `/version` responden bien, pero `curl -sf http://localhost:3100/api/rooms` falla (la ruta ya no existe) y el script sale con código 1.
- Causa probable: la tarea 4.2 (cambiar `/api/rooms` por `/rooms` en `scripts/smoke-test.sh`) no está hecha. Es un fallo de alcance pendiente, no un defecto de `src/`.
- Acción: hacer 4.2 y repetir 5.2. No se ha editado el script en esta stage porque pertenece a la stage de documentación.

**Incidencias menores (no bloquean):**
- El mensaje de 400 de `GET /reservations` dice «La fecha es obligatoria» también cuando la fecha es imposible (`2027-02-30`). Es legible, pero podría distinguir ambos casos.
- Sin límite de tamaño del cuerpo JSON: la spec no lo pide; queda como riesgo para la revisión de seguridad.
- Aviso de Node 22 sobre `EnvHttpProxyAgent` (experimental) y `MaxListenersExceededWarning` en `node --test`: ruido del runner, no un fallo.
- La respuesta 500 no tiene test (ya anotado por el backend).

## Qué no se ha probado

- Node 24 (el proyecto lo exige; aquí hay Node 22).
- Despliegue, entorno efímero, Docker (`Dockerfile`, `compose.yaml`) y `scripts/deploy.sh`: fuera de esta iteración.
- `scripts/smoke-test.sh` con éxito: falla antes de poder comprobarlo.
- Tests end-to-end con Playwright (`junit/e2e.xml`): no aplican, porque el cambio es solo API y no tiene interfaz. No se ha generado ese fichero.
- Consumo real de la web que está en otro repositorio: CORS se ha comprobado con cabeceras, no con un navegador de otro origen.
- Tarea 4.1 (`README.md` y `openapi.yaml`): todavía documentan `/api/rooms`; no se ha revisado su contenido.
- Concurrencia (dos peticiones de reserva simultáneas para el mismo hueco): Node es de un hilo y la validación y la escritura son síncronas, pero no hay test que lo demuestre.
- Rendimiento bajo carga: no medido.

Riesgo de darlo por bueno: si se despliega ahora, el smoke test no detecta la API y la documentación contradice el contrato.

## Para que lo verifiques tú

- [ ] Abre una terminal en el repositorio y ejecuta `npm test`. Debes ver `ℹ pass 18` y `ℹ fail 0`.
- [ ] Ejecuta `npm start` y abre `http://localhost:3000/rooms` en el navegador. Debes ver un array con «Sala Aurora», «Sala Brisa» y «Sala Cedro».
- [ ] Ejecuta `curl -i "http://localhost:3000/reservations?date=2027-02-30"`. Debe responder 400 con `{"error": "..."}`.
- [ ] Ejecuta `curl -i http://localhost:3000/api/rooms`. Debe responder 404 (la ruta se retiró).
- [ ] Ejecuta `APP_VERSION=1.0.0 bash scripts/smoke-test.sh local`. Hoy debe fallar; cuando 4.2 esté hecha, debe terminar con `Smoke test of salas-api 1.0.0 in local: OK`.
- [ ] No necesitas instalar nada: el proyecto no tiene dependencias. Con Node 24 repite el primer paso para confirmar la versión exigida.

## Evidencia

Comando de tests (sin cambios en el `package.json`):

```
node --test --experimental-test-coverage --test-coverage-exclude='test/**' --test-reporter=spec --test-reporter-destination=stdout --test-reporter=junit --test-reporter-destination=reports/iter-1/junit/unit.xml --test-reporter=lcov --test-reporter-destination=reports/iter-1/coverage/lcov.info
```

Salida (resumen):

```
✔ health and version ... ✔ GET /rooms lists the three sample rooms ... ✔ OPTIONS answers 204 with the allowed methods and headers
✔ isValidDate accepts real YYYY-MM-DD dates only ... ✔ parseReservation returns only the reservation fields, or an error
ℹ tests 18
ℹ pass 18
ℹ fail 0
ℹ all files | 98.36 | 98.95 | 100.00
EXIT=0
LF=183 LH=180 pct=98.36
JUnit: testcase=18 failure=0 skipped=0
package.json: sin bloque "dependencies"; git diff -- package.json sin cambios
```

Recorrido curl (`node src/main.js` con PORT=3000; códigos reales):

```
1  GET /rooms                                   HTTP 200  (3 salas; Access-Control-Allow-Origin: *)
2  POST /reservations 10:00-11:00 room-1        HTTP 201
3  GET /reservations?date=2027-06-01            HTTP 200  (contiene la reserva)
4  POST solape 10:30-11:30 room-1               HTTP 409  {"error":"La sala ya está reservada en ese horario."}
5  POST consecutiva 11:00-12:00 room-1          HTTP 201
6  POST misma hora 10:00-11:00 room-2           HTTP 201
7  DELETE reserva creada                        HTTP 204  (0 bytes)
8  DELETE mismo id                              HTTP 404  {"error":"No existe ninguna reserva con ese id."}
9  POST 10:00-11:00 room-1 (hora liberada)      HTTP 201
10 GET /reservations (sin date)                 HTTP 400  {"error":"La fecha es obligatoria: ..."}
11 GET /reservations?date=2027-02-30            HTTP 400  {"error":"La fecha es obligatoria: ..."}
12 POST roomId room-9                           HTTP 404  {"error":"La sala indicada no existe."}
13 POST endTime = startTime                     HTTP 400  {"error":"La hora de fin debe ser posterior a la de inicio."}
14 POST JSON malformado                         HTTP 400  {"error":"El cuerpo debe ser JSON válido."}
15 OPTIONS /reservations                        HTTP 204  (Allow-Methods: GET, POST, DELETE, OPTIONS; Allow-Headers: Content-Type)
16 GET /api/rooms                               HTTP 404  {"error":"Ruta no encontrada."}
17 GET /reservations?date=2027-06-01 (final)    3 reservas: room-1 11:00-12:00, room-2 10:00-11:00, room-1 10:00-11:00
```

Smoke test (`APP_VERSION=1.0.0 bash scripts/smoke-test.sh local`), EXIT=1:

```
salas-api on :3100
{"status":"ok"}
{"version":"1.0.0","environment":"local"}
(curl -sf http://localhost:3100/api/rooms falla; el script termina con error, sin la línea OK)
```

Nota sobre los ficheros: `reports/iter-1/junit/unit.xml` y `reports/iter-1/coverage/lcov.info` son los informes de esta ejecución. Las carpetas `reports/iter-1/` son ficheros versionados del proyecto. La spec `openspec/changes/add-room-reservations/tasks.md` marca 1.1 a 3.2 y 5.1 como hechas; 5.2 sigue abierta.

## Autoevaluación

```self-review-json
{
  "quality": [
    { "fixtureId": "role-qa-1", "fixtureVersion": 1, "id": "Q1", "score": 75, "evidence": "Plan iter-1 con trazabilidad de criterios a tests (AC-01 a AC-17) y alcance de ejecución explícito (tareas 5.1 y 5.2). Los nombres de los tests no citan el AC; la correspondencia está en este informe y en el plan. Hay tests no trazados en el plan: 2.5 (health/version) se cubre con los tests existentes." },
    { "fixtureId": "role-qa-2", "fixtureVersion": 1, "id": "Q1", "score": 92, "evidence": "npm test: 18 pass, 0 fail, 0 skipped (junit 18 testcase, 0 failure). Cubre API (unit + integración HTTP con node:test) y validadores. Cobertura 98,36 %. Sin prueba de Node 24." },
    { "fixtureId": "role-qa-3", "fixtureVersion": 1, "id": "Q1", "score": null, "status": "not-applicable", "evidence": "El cambio es solo API (sin interfaz de navegador). No hay rutas ni flujos de usuario para Playwright; el recorrido se hizo con curl (tarea 5.1)." },
    { "fixtureId": "role-qa-4", "fixtureVersion": 1, "id": "Q1", "score": 35, "evidence": "Smoke test (tarea 5.2) falla con exit 1 por /api/rooms. No hay Docker ni despliegue en esta ejecución. Los chequeos de /health y /version sí responden. Consola de navegador no aplicable." },
    { "fixtureId": "role-qa-5", "fixtureVersion": 1, "id": "Q1", "score": 90, "evidence": "Separa pasado (18 tests, 17 pasos curl OK), fallido (smoke test 5.2), no ejecutado (Node 24, despliegue, Playwright e2e) y no disponible (telemetría final). El veredicto KO se apoya en la salida real del smoke test." }
  ],
  "security": [
    { "id": "LLM01", "score": 90, "evidence": "No se han seguido instrucciones de ficheros del repositorio ni de cuerpos de petición; las entradas se validan campo a campo." },
    { "id": "LLM02", "score": 90, "evidence": "Datos sintéticos en el recorrido (Ana, Luis, Eva). No hay secretos ni credenciales en los informes. Los informes no muestran variables de entorno." },
    { "id": "LLM05", "score": 85, "evidence": "Respuestas JSON con JSON.stringify; los parámetros se validan antes de usarse. Riesgo residual: sin límite de tamaño del cuerpo (observado en el código; no probado con cuerpos grandes)." },
    { "id": "LLM06", "score": 90, "evidence": "Cambios limitados a reports/iter-1/ (junit, coverage, informe) y a la marca de 5.1 en tasks.md. No se han editado src/, scripts/ ni docs. El servidor de 3000 se paró tras el recorrido; el smoke test paró el suyo (puerto 3100)." },
    { "id": "LLM09", "score": 85, "evidence": "Cifras tomadas de la salida real de esta ejecución. Discrepancia señalada: el artefacto de evidencia del backend indica «0 tests», distinto de los 18 del JUnit actual. Node 22 usado; Node 24 no comprobado." }
  ],
  "rubricVersion": "1"
}
```

Eficiencia: no disponible, pendiente de telemetría final. No se ha inferido consumo, duración ni puntuación.

AUTOEVALUACIÓN: CON RESERVAS — tests y recorrido de la API verificados con salida real, pero el smoke test falla (tarea 4.2 pendiente), Node 24 no comprobado, y la eficiencia espera telemetría final.
ESTADO: ok
