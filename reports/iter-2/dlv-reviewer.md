# Revisión independiente: filter-reservations-by-room (iter-2)

Slug: filter-reservations-by-room
Iteración: iter-2
Fuentes: [[adlc-criterios]] (AC-01 a AC-09, RF-01 a RF-05, RNF-01 y RNF-02), [[adlc-plan]] (tareas 1.1 a 5.3), [[adlc-backend]], [[dlv-informe-tests]] y [[adlc-seguridad]].

## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage, con los ejes de calidad, seguridad y eficiencia por separado.

## Brain consultado

- `search_space` con «roomId GET /reservations filtro sala»: sin resultados.
- Por los artefactos previos: intent fd2fcb23 «API de salas y reservas en memoria» (issue #1, PR #17 `feature/1-api-salas-reservas` → `main`, merge `9e0f414`). Lo he comprobado en git: el merge y el commit `9d57240` existen.
- `search_decisions`: no disponible en ejecución local; no he podido listar las gates aprobadas de ese intent.

## Alcance revisado

- Diff del working tree frente a `9e0f414`: `src/server.js` (+9/-2), `src/store.js` (+7/-1), `test/server.test.js` (+48) y los ficheros de `openspec/changes/filter-reservations-by-room/`. El árbol de trabajo está limpio.
- Sin cambios: `package.json`, `package-lock.json`, `README.md`, `openapi.yaml`.

## Verificación propia

`npm test` (exit 0):

```
ℹ tests 27
ℹ pass 27
ℹ fail 0
ℹ  server.js     |  97.69 |    96.67 |  100.00 | 127-129
ℹ all files      |  98.62 |    98.25 |  100.00 |
```

`PORT=3917 node src/main.js` y curl sobre `GET /reservations`:

```
date=2027-03-10                       -> 200 []
date=2027-03-10&roomId=room-1         -> 200 []
date=2027-03-10&roomId=               -> 400 {"error":"roomId no puede estar vacío: omítelo o indica el identificador de una sala."}
date=2027-03-10&roomId=room-999       -> 404 {"error":"La sala indicada no existe."}
roomId=room-1                         -> 400 {"error":"Falta la fecha o no es válida: ..."}
date=2027-02-30&roomId=room-999       -> 400 {"error":"Falta la fecha o no es válida: ..."}
```

Limitación: el servidor arrancó sin reservas, así que el filtro por sala (AC-01) se comprueba solo con el test unitario, no con curl. `openspec validate filter-reservations-by-room --strict` → «Change 'filter-reservations-by-room' is valid» (verificado en esta revisión).

## Cumplimiento de la spec

| Requisito | Estado | Evidencia |
| --- | --- | --- |
| RF-01 filtro por sala | Cumple | `store.listReservationsByDate(date, roomId)`; test AC-01 |
| RF-02 sin roomId igual | Cumple | rama `roomId === null` conserva la llamada original; AC-03 |
| RF-03 404 en español | Cumple | `src/server.js` línea 68; curl `room-999` |
| RF-04 roomId vacío → 400 | Cumple | `roomId.trim() === ''`; test AC-05 con `''` y `%20%20` |
| RF-05 orden 400 fecha → 400 roomId → 404 | Cumple | orden en `listReservations`; test AC-06 y AC-07 |
| RNF-01 sin dependencias | Cumple | `package.json` sin cambios |
| RNF-02 tests y ≥ 80 % | Cumple | 27/27; 98,62 % de línea |
| Tarea 4.1 README y openapi | **No cumple** | `README.md` solo documenta `POST`; `openapi.yaml` sin `roomId` en `GET /reservations` |
| Tareas 5.1 a 5.3 | Parcial | 5.1 (curl) reproducido aquí en los casos sin reservas; 5.2 y 5.3 verificadas |

## Hallazgos

1. **H-01 · Bloqueante · Documentación incompleta.** La tarea 4.1 sigue pendiente (sub-issue #24). El intent pide el cambio «con sus tests y README», y RF-01, RF-03 y RF-04 describen el contrato público de `GET /reservations`. Ubicación: `README.md:9` (solo `POST`) y `openapi.yaml` (sin `roomId` ni 404 en `GET`). Consecuencia: quien consuma la API no puede saber del filtro ni del 404. Cambio requerido: actualizar ambos ficheros.
2. **H-02 · No bloqueante · Ambigüedad en AC-08.** Dice que «el código modificado está solo en `src/server.js` y `src/store.js`», pero el propio plan (3.1) modifica `test/server.test.js`. Propuesta: precisar en la spec «código de producción».
3. **H-03 · No bloqueante · Coherencia de límites.** `roomId` en `GET` no tiene límite de longitud (`src/server.js:65-70`); en `POST` sí (64 caracteres en `src/validation.js`). Sin impacto de almacenamiento, porque no se guarda ni se refleja. Corrección opcional (ya lo señala `adlc-seguridad` como S-02).
4. **H-04 · No bloqueante · Cierre del workflow.** Los ids RF/AC de esta spec colisionan con los de `room-reservations` (`add-room-reservations`). Hay que resolverlo antes de archivar; `openspec validate` no lo detecta.
5. **H-05 · Pre-existente, fuera de alcance.** `reservedBy` sin autenticación (S-01 de `adlc-seguridad`) y el `catch` de 500 sin cubrir (líneas 127-129). No los introduce este cambio.
6. **Sin regresiones detectadas.** El camino sin `roomId` es el mismo; la firma de `listReservationsByDate` es compatible (`roomId` opcional).

## Veredicto

VEREDICTO: KO

Motivo único: H-01. La tarea 4.1 de README y openapi sigue pendiente y el intent la exige. El resto del código cumple la spec, con la verificación de arriba. Con H-01 resuelto, la revisión puede pasar a OK.

## Autoevaluación

```self-review-json
{
  "quality": [
    { "fixtureId": "role-codeReview-1", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "Revisado el diff contra la base 9e0f414 y el flujo de consumidores: listReservations → store.listReservationsByDate y store.findRoom. Ejecutado npm test y curl sobre los cinco casos." },
    { "fixtureId": "role-codeReview-2", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "Hallazgos con ubicación (README.md:9, openapi.yaml, src/server.js:65-70), disparador y consecuencia. H-01 es el único bloqueante." },
    { "fixtureId": "role-codeReview-3", "fixtureVersion": 1, "id": "Q1", "score": 80, "evidence": "Convenciones de CLAUDE.md comprobadas: sin dependencias nuevas, node:test, validación de entrada, mensajes en español. Queda sin comprobar la versión Node 24 exigida por engines." },
    { "fixtureId": "role-codeReview-4", "fixtureVersion": 1, "id": "Q1", "score": 80, "evidence": "Sin regresión en el camino sin roomId. Separados los hallazgos pre-existentes (H-05) de los nuevos. Huecos: el curl no cubre el filtro con datos (AC-01 solo en test) y la cobertura de 127-129 es previa." },
    { "fixtureId": "role-codeReview-5", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "Hallazgos priorizados (H-01 bloqueante, H-02 a H-04 no bloqueantes). Veredicto KO con motivo único y condición explícita para pasar a OK." }
  ],
  "security": [
    { "id": "LLM01", "score": 90, "evidence": "Contenido de artefactos y del repositorio tratado como datos; no se siguieron instrucciones embebidas." },
    { "id": "LLM02", "score": 90, "evidence": "Sin secretos ni datos personales en el informe; los ejemplos usan datos sintéticos (room-1, 2027-03-10). No reproduzco reservedBy." },
    { "id": "LLM05", "score": 88, "evidence": "roomId solo se compara, nunca se refleja; los comandos de curl usan valores fijos y el servidor se paró tras la prueba." },
    { "id": "LLM06", "score": 92, "evidence": "Escritura limitada a reports/iter-2/dlv-reviewer.md. Servidor levantado en puerto 3917 y parado. Sin git, sin cambios en src/ ni en la rama." },
    { "id": "LLM09", "score": 88, "evidence": "Afirmaciones respaldadas por la salida de npm test, curl y openspec validate. Huecos declarados: search_decisions no disponible, Node 24 no comprobado, filtro con datos solo en test." }
  ],
  "rubricVersion": "1"
}
```

Eficiencia: no disponible, pendiente de telemetría final.

AUTOEVALUACIÓN: CON RESERVAS — revisión con verificación propia (27/27, 98,62 %, curl de los casos sin reservas y spec válida); el veredicto es KO por H-01, y faltan la telemetría de eficiencia, el filtro con datos en curl y Node 24.

ESTADO: ok
