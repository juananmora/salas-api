# Revisión independiente: add-room-reservations (iter-1)

Slug: add-room-reservations
Iteración: iter-1

## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final del informe, sobre la evidencia de esta ejecución (sin repetir la stage, sin ejecutar tests ni peticiones, sin modificar entregables).

## Alcance y fuentes

- Spec: `openspec/changes/add-room-reservations/` (`proposal.md`, `specs/room-reservations/spec.md`, `design.md`, `tasks.md`) y los criterios AC-01 a AC-18 de `adlc-criterios`.
- Estado revisado: working tree actual (`src/server.js`, `src/store.js`, `src/validation.js`, `scripts/smoke-test.sh`, `test/server.test.js`, `test/validation.test.js`, `README.md`, `openapi.yaml`, `tasks.md`, `package.json`). Sustituye a la revisión anterior de esta iteración, cuyos hallazgos R-01 a R-07 se han re-evaluado contra el código actual.
- Consumidos: `adlc-criterios`, `adlc-backend`, `dlv-informe-tests`, `adlc-seguridad` (hallazgo S-02 y su seguimiento) y `adlc-plan`. `adlc-frontend` no está en alcance y no se ha usado.
- Brain: `get_related_intents` y `search_space` no devolvieron nada relevante (el space no tiene repositorios cargados).
- Instrucción del equipo (course correction, Ana Ruiz): S-02 se corrige con un commit en la PR. Este informe la aplica: S-02 no se acepta como riesgo ni se da por decisión de alcance.
- No se ha ejecutado `npm test` en esta stage. La evidencia de ejecución es la que ya registró `dlv-informe-tests`. La revisión es de lectura del código y de los ficheros.

## Seguimiento de la revisión anterior

| Hallazgo | Estado | Evidencia actual |
| --- | --- | --- |
| R-01 (bloqueante) `smoke-test.sh` llama a `/api/rooms` | **Cerrado** | `scripts/smoke-test.sh` comprueba `/rooms` con `grep -q '"capacity"'`. |
| R-02 (bloqueante) README y openapi documentan `/api/rooms` | **Cerrado** | Ninguna referencia a `/api/rooms` en `README.md` ni `openapi.yaml`. La tarea 4.1 sigue sin marcar en `tasks.md`: hay que confirmarla y marcarla en la PR. |
| R-03 (medio) cuerpo sin límite de tamaño | **Cerrado** | `MAX_BODY_BYTES = 10 * 1024` en `src/server.js:8`, corte en `readJson` (`:39`), test «a body over 10 KB answers 400» en `test/server.test.js:118` (AC-18, tarea 2.6 marcada). |
| R-05 CORS solo comprobado en `GET` | **Cerrado** | `test/server.test.js:182-202` comprueba `Access-Control-Allow-Origin` en 201, 400, 409, 204, 404 y 200. |
| R-07 mensaje incorrecto para fecha imposible | **Cerrado** | `src/server.js` responde «Falta la fecha o no es válida: usa el formato YYYY-MM-DD y una fecha real.». |
| R-04 / S-02 longitud de `roomId`/`reservedBy` y tope de reservas | **Abierto** | Ver hallazgo F-01. |
| R-06 ruta de cobertura `reports/lcov.info` exigida por AC-15 | Pendiente de evidencia | Menor; la ruta de `npm test` debe quedar registrada en la evidencia de QA. |

## Cumplimiento de la spec

| Requisito | Estado | Evidencia |
| --- | --- | --- |
| RF-01 `GET /rooms` (200, tres salas) | Cumple | `src/store.js` (`room-1..3`), `src/server.js` ruta `/rooms`; test «GET /rooms lists the three sample rooms». |
| RF-02 `GET /reservations?date=` (200 / 400) | Cumple | `listReservations`; tests de día y de fecha ausente o inválida. |
| RF-03 `POST /reservations` (201, 400, 404, 409; orden 400→404→409; nada guardado si falla) | Cumple | `createReservation` en `src/server.js`; tests de datos malos, sala inexistente y solape. |
| RF-03 intervalo abierto | Cumple | `hasOverlap` en `src/store.js`: `startTime < endTime && start < reservation.endTime`; test de consecutivas y salas distintas. |
| RF-04 `DELETE /reservations/{id}` (204 / 404) | Cumple | `removeReservation`; tests de anulación y de id inexistente. |
| RF-05 errores `{ error }` en español | Cumple | `sendError` en todas las rutas; tests de 400, 404 y 405. |
| RF-06 CORS y `OPTIONS` 204 | Cumple | `cors` en `send`, `sendPreflight` y el 204 de DELETE; test de preflight. |
| RNF-01 sin dependencias nuevas | Cumple | `package.json` sin bloque `dependencies`; sin cambios de dependencias. |
| RNF-02 `node:test` y cobertura ≥ 80 % | Cumple (según QA) | Script `npm test` con `--experimental-test-coverage`; cifra a contrastar con `dlv-informe-tests`, no re-ejecutada aquí. |
| RNF-03 validar todo lo recibido | **Parcial** | Fecha real, `HH:MM`, JSON, tamaño de cuerpo y `id` del servidor cubiertos. Faltan longitudes máximas de `roomId` y `reservedBy` y tope de reservas (F-01). |

## Hallazgos

**F-01 (bloqueante para esta revisión, Media): S-02 sigue abierto.**
- Dónde: `src/validation.js:24-27` (`isFilledString` para `roomId` y `reservedBy`, sin longitud máxima) y `src/store.js:27-31` (`addReservation`, sin tope de reservas).
- Disparador: cualquier cliente, sin autenticación, envía `POST /reservations` válidos en bucle, o con `roomId`/`reservedBy` de hasta 10 KB (el límite de R-03 ya lo permite).
- Consecuencia: la memoria del proceso crece sin límite. Con el límite de cuerpo cerrado, el tamaño por petición está acotado, pero el número de reservas no. RNF-03 exige validar todo lo recibido.
- Corrección acordada por el equipo: se corrige con un commit en la PR (no se acepta el riesgo). Orden sugerido: (1) delta de spec con un requisito o escenario nuevo para los límites, en `openspec/changes/add-room-reservations/specs/room-reservations/spec.md`; (2) longitud máxima de `roomId` y `reservedBy` con 400 `{ error }` en español; (3) tope de reservas en memoria con respuesta de error; (4) un test por límite en `test/server.test.js` y `test/validation.test.js`.
- Nota: el informe de seguridad ofrecía como alternativa «aceptar el riesgo por escrito». Queda superado por la instrucción del equipo.

**F-02 (menor, trazabilidad): tarea 4.1 sin marcar.**
- Dónde: `openspec/changes/add-room-reservations/tasks.md:39`.
- Consecuencia: README y openapi ya no citan `/api/rooms`, pero la tarea no está verificada ni marcada. Validez YAML de `openapi.yaml` no comprobada aquí.
- Corrección: validar `openapi.yaml` y marcar 4.1 cuando se confirme.

**Lo que no bloquea:** el código de `/version` (S-04, preexistente) y el riesgo de CORS `*` con `reservedBy` (S-03) siguen siendo decisiones de negocio ya documentadas en el informe de seguridad; no son defectos de este cambio.

## Lo que funciona bien

- Orden de validación en `POST /reservations` (400 → 404 → 409), coincidente con `design.md`.
- Reservas rechazadas no se guardan (tests con consulta posterior).
- `createStore()` por aplicación aísla los tests y cumple «en memoria».
- Los pipelines de despliegue ejecutan `smoke-test.sh`, que ya usa `/rooms`.

## Veredicto

VEREDICTO: KO

Motivo: F-01 (S-02) sigue abierto en el código actual y es un requisito de RNF-03 sin cumplir. El equipo ha decidido corregirlo con un commit en la PR, así que la revisión pasa a OK cuando ese commit incluya el delta de spec, los límites, el tope de reservas y sus tests, y QA lo vuelva a verificar. F-02 es una corrección de trazabilidad menor.

## Qué no se ha comprobado

- No se ha ejecutado `npm test`, `npm start`, `scripts/smoke-test.sh` ni peticiones HTTP en esta stage.
- Validez de `openapi.yaml` y su contenido completo no revisados en detalle.
- Node 24 (exigido por `package.json`) no comprobado.
- Comportamiento de CORS en un navegador real no comprobado.
- La revisión no es una certificación de seguridad.

## Autoevaluación

```self-review-json
{
  "quality": [
    { "fixtureId": "role-codeReview-1", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "Contrastado el estado actual con spec.md, criterios AC-01 a AC-18, design.md y tasks.md; seguido el consumo en smoke-test.sh, README, openapi.yaml y test/server.test.js. Hallazgos R-01 a R-03, R-05 y R-07 verificados como cerrados por lectura." },
    { "fixtureId": "role-codeReview-2", "fixtureVersion": 1, "id": "Q1", "score": 90, "evidence": "Cada hallazgo abierto tiene fichero y línea, disparador y consecuencia: F-01 en validation.js:24-27 y store.js:27-31; F-02 en tasks.md:39. Lo no demostrado se declara como limitación." },
    { "fixtureId": "role-codeReview-3", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "Convenciones verificadas: sin dependencias nuevas (package.json), node:test, validación de entrada, respuestas JSON con { error }, archivo OpenSpec con tarea 4.1 pendiente de marcar. No se reportan preferencias de estilo." },
    { "fixtureId": "role-codeReview-4", "fixtureVersion": 1, "id": "Q1", "score": 80, "evidence": "Regresiones de la revisión anterior re-evaluadas: R-01, R-02, R-03, R-05 y R-07 cerrados. Pendiente separado: límites de longitud y tope de reservas (F-01), que es una brecha de cumplimiento de RNF-03, no una regresión. Cobertura de QA no re-ejecutada." },
    { "fixtureId": "role-codeReview-5", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "Priorizados F-01 (bloqueante) y F-02 (menor). El KO se apoya en lectura del código; el camino a OK queda definido (commit en la PR con delta de spec, límites, tope y tests, y re-verificación de QA). Limitaciones declaradas." }
  ],
  "security": [
    { "id": "LLM01", "score": 90, "evidence": "Contenido del repositorio y del cuerpo de petición tratado como datos; ninguna instrucción embebida en ficheros o en el cuerpo se ha seguido." },
    { "id": "LLM02", "score": 90, "evidence": "Sin secretos ni datos personales en el informe; los datos de ejemplo son sintéticos. El riesgo de exposición de reservedBy por CORS * (S-03) se remite al informe de seguridad." },
    { "id": "LLM05", "score": 75, "evidence": "Salida JSON con JSON.stringify y entrada validada campo a campo. Brecha abierta: sin longitud máxima en roomId/reservedBy ni tope de reservas (F-01, S-02 de seguridad)." },
    { "id": "LLM06", "score": 90, "evidence": "Solo lectura del working tree; no se ha modificado código, spec ni informes ajenos, ni se ha desplegado ni accedido a sistemas externos. Se escribe únicamente reports/iter-1/dlv-reviewer.md." },
    { "id": "LLM09", "score": 85, "evidence": "Cada afirmación cita fichero y línea o el test existente. No se han afirmado resultados de ejecución; huecos declarados (npm test, smoke test, Node 24, navegador real, validez de openapi.yaml)." }
  ],
  "rubricVersion": "1"
}
```

Eficiencia: no disponible, pendiente de telemetría final. No se ha inferido consumo, duración ni puntuación.

```veredictos
dlv-reviewer: KO
- F-01 (bloqueante, S-02 Media): validation.js:24-27 y store.js:27-31 no limitan la longitud de roomId/reservedBy ni el número de reservas. Corregir en la PR con un commit: delta de spec previo (RNF-03), límites con 400 { error }, tope de reservas con su error y un test por límite.
- F-02 (menor): tasks.md:39 (tarea 4.1) sigue sin marcar. Validar openapi.yaml y marcarla cuando se confirme.
```

AUTOEVALUACIÓN: CON RESERVAS — revisión del estado actual con evidencia de ficheros y líneas; veredicto KO por S-02 (corrección acordada en la PR); sin ejecución de tests en esta stage; eficiencia pendiente de telemetría final.
ESTADO: ok
