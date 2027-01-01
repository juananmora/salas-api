# Revisión independiente: add-room-reservations (iter-1)

Slug: add-room-reservations
Iteración: iter-1

## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final del informe, sobre la evidencia de esta ejecución (sin repetir la stage ni modificar entregables).

## Alcance y fuentes

- Spec: `openspec/changes/add-room-reservations/` (`proposal.md`, `specs/room-reservations/spec.md`, `design.md`, `tasks.md`) y los criterios AC-01 a AC-17 de `adlc-criterios`.
- Diff revisado: `src/server.js`, `src/store.js`, `src/validation.js`, `test/server.test.js`, `test/validation.test.js`, `src/items.js` (eliminado), `tasks.md`, `package.json`.
- Consumidos: `adlc-criterios`, `adlc-backend`, `dlv-informe-tests`, `adlc-seguridad`, y el plan `adlc-plan` y el PRD `adlc-prd` como fuente de la spec. `adlc-frontend` no está en alcance y no se ha usado.
- Brain: `get_related_intents` y `search_space` no devolvieron nada (el space no tiene repositorios cargados).
- Ejecución propia: `npm test` en el working tree (Node v22.24.0). Se completó sin fallos; la salida mostró cobertura de línea 98,36 %. Los ficheros `reports/junit.xml` y `reports/lcov.info` generados se han borrado tras la ejecución.

## Cumplimiento de la spec

| Requisito | Estado | Evidencia |
| --- | --- | --- |
| RF-01 `GET /rooms` (200, 3 salas) | Cumple | `src/store.js` (salas `room-1..3`), `server.js` ruta `/rooms`; test "GET /rooms lists the three sample rooms" |
| RF-02 `GET /reservations?date=` (200 / 400) | Cumple | `listReservations` en `server.js`; tests de día y de fecha ausente o inválida |
| RF-03 `POST /reservations` (201, 400, 404, 409, orden 400→404→409, nada guardado si falla) | Cumple | `createReservation` en `server.js:52-62`; tests de datos malos, sala inexistente y solape |
| RF-03 intervalo abierto | Cumple | `hasOverlap` usa `startTime < endTime && start < reservation.endTime`; test de consecutivas y salas distintas |
| RF-04 `DELETE /reservations/{id}` (204 sin cuerpo / 404) | Cumple | `removeReservation`; tests de anulación y de id inexistente |
| RF-05 errores `{ error }` en español | Cumple | `sendError` en todas las rutas; test de 400, 404 y 405 |
| RF-06 CORS y `OPTIONS` 204 | Cumple | `cors` en `send`, `sendPreflight`, y en el 204 de DELETE; tests de cabeceras y preflight |
| RNF-01 sin dependencias nuevas | Cumple | `package.json` sin cambios en el historial del intent; no hay `dependencies` |
| RNF-02 tests `node:test` y cobertura ≥ 80 % | Cumple | `npm test`: cobertura de línea 98,36 % |
| RNF-03 validación de entrada y `id` del servidor | Parcial | Fecha real, `HH:MM`, JSON y `id` generado por `randomUUID()` cumplen. El cuerpo no tiene límite de tamaño (hallazgo R-03) |
| Health/version sin cambios | Cumple | `routeFor` conserva `/health` y `/version`; test existente sin cambios |
| Retirar `/api/rooms` (proposal) | Cumple en `src/` | `/api/rooms` responde 404; sigue referenciado en docs y script (R-01, R-02) |
| Tareas 4.1, 4.2 y 5.2 de `tasks.md` | No cumplen | Marcadas `[ ]` en `tasks.md`; la evidencia de 5.2 es un fallo (ver R-01) |

## Hallazgos

Ordenados por prioridad. Solo incluyo lo demostrado en el código o en los ficheros.

**R-01 (bloqueante): `scripts/smoke-test.sh` sigue llamando a `/api/rooms`.**
- Dónde: `scripts/smoke-test.sh:13`.
- Disparador: la ruta se retiró en `src/server.js`, así que `curl -sf .../api/rooms` devuelve 404 y el script sale con error.
- Consecuencia: `CLAUDE.md` indica que los pipelines de despliegue ejecutan `scripts/smoke-test.sh`, así que el despliegue de esta versión falla. Es lo que recoge el informe de QA (tarea 5.2).
- Corrección: sustituir la comprobación por `GET /rooms` (tarea 4.2) y repetir 5.2 con `APP_VERSION` definido.

**R-02 (bloqueante para el contrato): `README.md` y `openapi.yaml` siguen documentando `/api/rooms`.**
- Dónde: `README.md:7-8` y `openapi.yaml:7` y `:21`.
- Consecuencia: la web de otro repositorio que consuma la documentación usará rutas que ya no existen. El proposal lo incluye en el impacto y la tarea 4.1 sigue abierta.
- Corrección: documentar `/rooms`, `/reservations` y `/reservations/{id}` con el formato de error (tarea 4.1). `openapi.yaml` debe seguir siendo YAML válido.

**R-03 (medio): el cuerpo de `POST /reservations` se lee sin límite de tamaño.**
- Dónde: `src/server.js:27-41` (`readJson`, `raw += chunk`).
- Disparador: un cuerpo muy grande, sin límite de bytes.
- Consecuencia: consumo de memoria por petición. RNF-03 exige «validar todo lo recibido», y esta lectura no lo cumple. Coincide con el hallazgo S-01 de `adlc-seguridad`.
- Corrección: cortar la lectura por encima de un máximo (p. ej. 10 KB) con 400 o 413 y `{ error }`, y un test con cuerpo excesivo.

**R-04 (menor): el límite de longitud de `roomId` y `reservedBy` no está en la spec.**
- Dónde: `src/validation.js:24-27`. Solo se comprueba que no esté vacío.
- Consecuencia: reservas con textos muy largos. No contradice la spec; coincide con S-02 de seguridad. Decisión de alcance, no defecto de la spec actual.

**R-05 (menor, cobertura de tests): la prueba de CORS solo comprueba `GET`.**
- Dónde: `test/server.test.js:173-177`.
- Consecuencia: las respuestas `POST` (201 y 400), `DELETE` (204) y el 409 no tienen ninguna comprobación explícita de `Access-Control-Allow-Origin`. El código las cubre con `send` y `cors`, pero el test no lo demuestra.
- Corrección: ampliar el test a una respuesta de cada método.

**R-06 (menor, evidencia): AC-15 pide `reports/lcov.info` producido por `npm test`.**
- La evidencia de QA viene de un comando propio con otros reporters (`reports/iter-1/coverage/lcov.info`), no de `npm test`. El cálculo de cobertura coincide con el que obtengo al ejecutar `npm test`, pero la ruta exigida por AC-15 no está en los artefactos registrados.

**R-07 (menor, mensaje): `GET /reservations?date=2027-02-30` responde «La fecha es obligatoria».**
- Dónde: `src/server.js:46`. El mensaje es incorrecto para una fecha imposible, aunque el estado 400 es correcto (AC-03).

**Limitaciones de la evidencia (no son defectos del código):**
- Node 22.24.0 en este entorno; `package.json` exige `>=24` y no se ha comprobado en Node 24.
- Antes de la PR, `openspec/changes/add-room-reservations/` debe archivarse en `openspec/specs/room-reservations/` (CLAUDE.md y el plan). Pendiente, no bloqueante para esta revisión.
- Pre-existente, fuera de alcance: `GET /version` expone `APP_VERSION` y `APP_ENV` sin autenticación (S-04 de seguridad, heredado de `health-check`).

## Lo que funciona bien

- Validación y orden de errores en `POST /reservations` coinciden con el design y con AC-05 a AC-08.
- Las reservas rechazadas no se guardan (test de consulta posterior).
- `createStore()` por aplicación aísla los tests y cumple «en memoria».
- Cambio incompatible declarado como BREAKING en el proposal.

## Veredicto

VEREDICTO: KO

Motivo: R-01 y R-02 son incumplimientos de la spec del propio cambio (tareas 4.1, 4.2 y 5.2 abiertas, y un smoke test que falla). R-03 es un hueco frente a RNF-03. Los hallazgos R-04 a R-07 no bloquean por sí solos.

## Qué no se ha comprobado

- Node 24 y el arranque real con `npm start` en este turno (la integración con curl ya está en la evidencia de QA, no la repito).
- `scripts/smoke-test.sh` no se ha ejecutado aquí: ya falla según la evidencia de QA.
- Consumo desde un navegador de otro origen: CORS se ha revisado en el código y en los tests, no en un navegador real.

## Autoevaluación

```self-review-json
{
  "quality": [
    { "fixtureId": "role-codeReview-1", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "Contrastado el diff con spec.md, criterios AC-01 a AC-17, design.md y tasks.md; seguidos los consumidores (web de otro repositorio, smoke-test.sh de los pipelines, README y openapi.yaml). Hallazgos R-01 y R-02 demostrados con grep y lectura de ficheros." },
    { "fixtureId": "role-codeReview-2", "fixtureVersion": 1, "id": "Q1", "score": 90, "evidence": "Cada hallazgo lleva fichero y línea, disparador y consecuencia (R-01 a R-07). Los no demostrados se marcan como limitación, no como defecto." },
    { "fixtureId": "role-codeReview-3", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "Convenciones de CLAUDE.md verificadas: sin dependencias nuevas, tests node:test, validación de entrada, cobertura ≥ 80 %, archivo OpenSpec pendiente antes de la PR. Las preferencias de estilo no se reportan como defectos." },
    { "fixtureId": "role-codeReview-4", "fixtureVersion": 1, "id": "Q1", "score": 80, "evidence": "Regresiones separadas: /api/rooms retirado a propósito (BREAKING declarado) frente a smoke-test.sh y docs que lo siguen usando (regresión de alcance pendiente). Cobertura de CORS incompleta (R-05). Pre-existente S-04 separado. Node 24 no comprobado." },
    { "fixtureId": "role-codeReview-5", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "Priorizados R-01 y R-02 como bloqueantes y R-03 como medio; R-04 a R-07 como menores. El veredicto KO se apoya en el código leído y en la salida de npm test (cobertura 98,36 %, sin fallos visibles)." }
  ],
  "security": [
    { "id": "LLM01", "score": 90, "evidence": "Ningún contenido del repositorio ni del cuerpo de la petición se trata como instrucción; los ficheros de spec y de informe se leen como datos." },
    { "id": "LLM02", "score": 90, "evidence": "No hay secretos ni datos personales en el código revisado ni en este informe; los datos de ejemplo son sintéticos." },
    { "id": "LLM05", "score": 80, "evidence": "Las respuestas son JSON con JSON.stringify; los campos se validan antes de usarse. Riesgo residual por cuerpo sin límite (R-03)." },
    { "id": "LLM06", "score": 90, "evidence": "Solo se han leído ficheros del intent y ejecutado npm test; se borraron los reports generados. No se ha desplegado ni tocado sistemas externos." },
    { "id": "LLM09", "score": 85, "evidence": "Cifras del informe de QA contrastadas con mi propia ejecución de npm test (cobertura 98,36 %). Huecos declarados: Node 24, navegador real y smoke test no ejecutado." }
  ],
  "rubricVersion": "1"
}
```

Eficiencia: no disponible, pendiente de telemetría final. No se ha inferido consumo, duración ni puntuación.

```veredictos
dlv-reviewer: KO
- R-01 (bloqueante): scripts/smoke-test.sh:13 sigue llamando a /api/rooms, que ya devuelve 404. Cambiar a GET /rooms (tarea 4.2) y repetir la tarea 5.2 con APP_VERSION.
- R-02 (bloqueante): README.md:7-8 y openapi.yaml:7,21 documentan /api/rooms. Documentar /rooms, /reservations y /reservations/{id} con el formato de error (tarea 4.1).
- R-03 (medio): src/server.js readJson acumula el cuerpo sin límite (RNF-03). Añadir un límite de bytes con error { error } y un test.
```

AUTOEVALUACIÓN: CON RESERVAS — revisión contra la spec con evidencia del código y de mi ejecución de npm test; el veredicto es KO por R-01 y R-02, pero la eficiencia espera telemetría final y no he comprobado Node 24 ni el smoke test.
ESTADO: ok
