# Informe de backend: add-room-reservations (iter-1)

Slug: add-room-reservations
Iteración: iter-1

## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final del informe, sobre la evidencia de esta ejecución.

## Fuentes consultadas

- Plan `adlc-plan` (tareas 1.1 a 2.5 y bloque T-01 a T-08) y criterios `adlc-criterios` (AC-01 a AC-17).
- Spec delta `openspec/changes/add-room-reservations/specs/room-reservations/spec.md`, `design.md`, `proposal.md`.
- Brain: `get_related_intents` y `search_space` no devolvieron nada relevante, porque el space no tiene repositorios cargados.
- `CLAUDE.md`, `package.json` (Node >=24, sin dependencias) y `openspec/config.yaml`.

## Cambios de spec

Ninguno. El delta ya cubre todo lo implementado. No se añadió comportamiento fuera de él.

## Cambios en el repositorio

- `src/store.js` (nuevo): `createStore()` con las salas `room-1` Sala Aurora (4), `room-2` Sala Brisa (8) y `room-3` Sala Cedro (12), y reservas en memoria con ids `randomUUID()`. Cada aplicación crea su propio almacén.
- `src/validation.js` (nuevo): `isValidDate` (regex y vuelta por `Date`), `isValidTime` (00:00 a 23:59) y `parseReservation` (devuelve `{ value }` o `{ error }` en español).
- `src/server.js`: rutas `GET /rooms`, `GET /reservations?date=`, `POST /reservations`, `DELETE /reservations/{id}`, `GET /health` y `GET /version` sin cambios. Se retira `/api/rooms`. CORS en todas las respuestas, `OPTIONS` con 204, errores `{ error }`. En `POST` el orden es 400, después 404 de sala y 409 de solape, y nada se guarda si falla. Un método no admitido en una ruta conocida responde 405, y una ruta desconocida 404.
- `src/items.js`: eliminado (sustituido por `src/store.js`).
- `test/server.test.js`: reescrito para AC-01 a AC-17, con el test de health y version intacto.
- `test/validation.test.js` (nuevo): tests unitarios de los validadores.
- `openspec/changes/add-room-reservations/tasks.md`: marcadas `[x]` las tareas 1.1 a 3.2.

## Tareas

- 1.1: hecha. `GET /rooms` devuelve tres salas con `id`, `name` y `capacity` (test AC-01).
- 1.2: hecha. Tests de `2027-02-30`, `24:00`, campo ausente y `endTime` ≤ `startTime`.
- 1.3: hecha. Solape con intervalo abierto, con tests AC-07 y AC-08.
- 2.1: hecha. Las cuatro rutas nuevas, y `/api/rooms` retirado (404).
- 2.2: hecha. Orden 400, 404 y 409; la consulta posterior confirma que no se guarda nada rechazado.
- 2.3: hecha. Errores `{ error }` en 400, 404 y 405, y 400 ante JSON malformado.
- 2.4: hecha. CORS y preflight 204.
- 2.5: hecha. Health y version sin cambios.
- 3.1: hecha. `npm test` pasa.
- 3.2: hecha. Cobertura de línea 98,36 %.
- 4.1, 4.2, 4.3, 5.1, 5.2 (docs, smoke test, confirmación de `package.json`, integración): pendientes. Pertenecen a otras stages y no se han tocado. Hasta que 4.2 se haga, `scripts/smoke-test.sh` sigue comprobando `/api/rooms` y fallará. `README.md` y `openapi.yaml` siguen documentando `/api/rooms`.

## Evidencia

Comando: `npm test` (Node v22.24.0 en este entorno; el `package.json` pide >=24, no comprobado aquí).

```
ℹ tests 18
ℹ pass 18
ℹ fail 0
ℹ all files      |  98.36 |    98.95 |  100.00 |
LF=183 LH=180 pct=98.36
EXIT=0
```

`package.json` no se ha modificado y no tiene `dependencies`.

## Lo que no se ha comprobado

- La integración con `curl` contra `npm start` (tarea 5.1) y `scripts/smoke-test.sh` (5.2): fuera del alcance de esta stage.
- Node >=24: el entorno tiene Node 22.
- Sin límite de tamaño del cuerpo JSON: la spec no lo pide y queda como riesgo a valorar en la revisión de seguridad.
- La respuesta 500 (`catch`) no tiene test.

## Autoevaluación

```self-review-json
{
  "quality": [
    { "fixtureId": "role-backend-1", "fixtureVersion": 1, "id": "Q1", "score": 92, "evidence": "Implementa GET /rooms, GET y POST /reservations, DELETE /reservations/{id} con los códigos de la spec (200, 201, 204); tests AC-01, AC-02, AC-04, AC-09 y AC-10 pasan en npm test (18/18)." },
    { "fixtureId": "role-backend-2", "fixtureVersion": 1, "id": "Q1", "score": 90, "evidence": "Validación de campos obligatorios, fecha real (2027-02-30), HH:MM 00:00-23:59 (24:00 rechazado), endTime > startTime y JSON malformado. Tests en test/validation.test.js y test/server.test.js. Sin límite de tamaño del cuerpo: no lo exige la spec." },
    { "fixtureId": "role-backend-3", "fixtureVersion": 1, "id": "Q1", "score": 90, "evidence": "Errores 400, 404, 405 y 409 con { error } en español (tests AC-11, AC-17). Ruta desconocida 404 y método no admitido 405 con cuerpo JSON. La respuesta 500 no tiene test." },
    { "fixtureId": "role-backend-4", "fixtureVersion": 1, "id": "Q1", "score": 60, "evidence": "Lógica en sus módulos (store, validation, server) y CORS en todas las respuestas. Cambio incompatible declarado (BREAKING en proposal.md). Parcial: scripts/smoke-test.sh, README.md y openapi.yaml siguen usando /api/rooms hasta las tareas 4.1 y 4.2, fuera de esta stage." },
    { "fixtureId": "role-backend-5", "fixtureVersion": 1, "id": "Q1", "score": 75, "evidence": "npm test: 18 pasan, 0 fallan, cobertura de línea 98,36 % (LH 180 / LF 183) con salida real registrada. Falta la prueba de integración con curl y smoke-test (5.1, 5.2) y la ejecución en Node 24." }
  ],
  "security": [
    { "id": "LLM01", "score": 90, "evidence": "Ningún contenido del repositorio o de la petición se interpreta como instrucción; el cuerpo solo se parsea como JSON y se valida campo a campo." },
    { "id": "LLM02", "score": 95, "evidence": "Sin secretos, credenciales ni datos personales en el código ni en los tests; los datos de prueba son sintéticos (Ana, Sala Aurora)." },
    { "id": "LLM05", "score": 85, "evidence": "Las respuestas son JSON con JSON.stringify; no hay HTML ni construcción de comandos. Los parámetros se validan antes de usarse. Riesgo residual: sin límite de tamaño del cuerpo." },
    { "id": "LLM06", "score": 90, "evidence": "Cambios limitados a src/, test/ y el tasks.md del cambio; no se han desplegado ni tocado sistemas externos. Se eliminó src/items.js, lo que indica el diseño." },
    { "id": "LLM09", "score": 85, "evidence": "Cifras tomadas de la salida real de npm test. Huecos declarados: integración con curl, smoke test, Node 24 y respuesta 500 sin test." }
  ],
  "rubricVersion": "1"
}
```

Eficiencia: no disponible, pendiente de telemetría final. No se ha inferido ningún consumo ni puntuación.

AUTOEVALUACIÓN: CON RESERVAS — API y tests completos y verificados, pero docs, smoke test y verificación de integración siguen pendientes de sus stages y la eficiencia espera telemetría final.
ESTADO: ok
