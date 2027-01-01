## Skills ejecutadas

- `aidlc--self-review`: autoevaluación antes de `send_output`, con calidad, seguridad y eficiencia por separado.

# Cierre: filter-reservations-by-room (iter-2)

Slug: filter-reservations-by-room
Iteración: iter-2
Fuentes: [[adlc-prd]] (RF-01 a RF-05, RNF-01 y RNF-02), [[adlc-review]] (veredicto KO por H-01), [[dlv-informe-tests]] (27/27, cobertura 98,62 %) y [[adlc-seguridad]] (sin hallazgos bloqueantes).
Reporte en el repositorio: `reports/iter-2/dlv-orchestrator.md`.

## Corrección del equipo y estado de H-01

- La corrección de Luis Martín da H-01 por resuelto con el commit de una persona en la rama (README con `roomId`, 83d44dc). H-02 a H-05 no bloquean.
- Comprobado en solo lectura: el commit 83d44dc no aparece en ninguna referencia local ni remota de este checkout (`origin/aidlc/f68ed044`, `origin/aidlc/5a4489d7`, `origin/main`). `README.md` y `openapi.yaml` siguen sin `roomId` en `GET /reservations`.
- No he tocado README ni openapi: es trabajo de la persona. La tarea 4.1 queda `[ ]` y la sub-issue #24 queda pendiente hasta que el commit aparezca en la rama y su diff se compruebe.

## Brain consultado

- No he vuelto a consultar Brain en esta reanudación: uso las referencias de los artefactos del intent.
- Intent fd2fcb23 «API de salas y reservas en memoria» (issue #1, PR #17 `feature/1-api-salas-reservas` → `main`, merge `9e0f414`; commit `9d57240` con los límites de S-02). Decisión `dlv-decision-pr` «NO MERGEAR» por F-01, citada en [[dlv-informe-tests]].
- `search_decisions` no disponible en esta ejecución: no he podido listar las gates aprobadas de ese intent.

## Resumen

- Cambio: `GET /reservations` acepta `roomId` opcional. Sin él, la respuesta no cambia. `roomId` vacío responde 400; sala inexistente, 404 con `{ error }` en español. La fecha sigue siendo obligatoria y se valida primero.
- Código: `src/server.js` (+9/-2), `src/store.js` (+7/-1) y `test/server.test.js` (+48). `package.json` y `package-lock.json` sin cambios.
- Tests: salida real de la stage de QA: 27 pasan, 0 fallan; línea 98,62 % (`src/server.js` 97,69 %). No los he reejecutado.
- Spec: `openspec validate filter-reservations-by-room --strict` válida (salida de QA).
- Revisión independiente: KO por H-01. Con H-01 resuelto según la corrección, el veredicto puede pasar a OK; falta comprobar el commit.

## Tabla de criterios

| Criterio | Qué comprueba | Estado | Evidencia |
| --- | --- | --- | --- |
| AC-01 | Filtro por sala con reservas | Cumple | Test QA «lists only that room on that day (AC-01, AC-03)» |
| AC-02 | Sala existente sin reservas → `[]` | Cumple | Test QA «answers 200 and []» |
| AC-03 | Sin `roomId`, respuesta igual | Cumple | Test QA de regresión; `git diff` solo añade un filtro opcional |
| AC-04 | Sala inexistente → 404 `{ error }` en español | Cumple | Test QA; revisión: `roomId=room-999` → 404 |
| AC-05 | `roomId` vacío o con espacios → 400 | Cumple | Test QA «empty roomId answers 400» |
| AC-06 | Fecha ausente o inválida con `roomId` → 400 | Cumple | Test QA «roomId still requires a valid date» |
| AC-07 | Fecha inválida antes que sala inexistente | Cumple | Test QA «an invalid date is answered before an unknown roomId» |
| AC-08 | Sin dependencias nuevas; código en `src/server.js` y `src/store.js` | Cumple con matiz | `package.json` sin cambios. El diff incluye `test/server.test.js`, previsto en el plan; precisar en la spec (H-02) |
| AC-09 | Suite verde y cobertura ≥ 80 % | Cumple | 27/27; línea 98,62 % (QA) |
| Tarea 4.1 (RF-01, RF-03, RF-04 en docs) | README y openapi con `roomId` y 404 | Pendiente | H-01 resuelto según la corrección; no visible en el checkout |

## Pendiente

- Tarea 4.1: comprobar que 83d44dc está en la rama y revisar el diff de `README.md` y `openapi.yaml`.
- Tarea 5.1: recorrido con curl de los cinco casos. No ejecutado en esta stage.
- Tarea 5.2: dependencias sin cambios (comprobado). El criterio de ficheros necesita la precisión de H-02.
- Tarea 5.3: `openspec validate` ya dio válida en QA; repetirlo después de 4.1.
- No bloquean (H-03 a H-05): límite de longitud de `roomId` en GET; ids RF/AC duplicados con `add-room-reservations`; `reservedBy` sin autenticación (S-01, pre-existente).
- Decisión humana: archivar `add-room-reservations` en esta PR o no.
- Node 24 no verificado (QA usó v22.24.0).
- Archivar la spec: queda para la stage «Archivar la spec», tras aprobación de la PR. No se ha tocado `openspec/specs/`.

## Cómo probarlo

```bash
npm test      # esperado: pass 27, fail 0; línea >= 98 %
PORT=3000 npm start &
curl "http://localhost:3000/reservations?date=2027-03-10"                   # 200
curl "http://localhost:3000/reservations?date=2027-03-10&roomId=room-1"     # 200
curl "http://localhost:3000/reservations?date=2027-03-10&roomId="           # 400
curl "http://localhost:3000/reservations?date=2027-03-10&roomId=room-999"   # 404 {"error":"La sala indicada no existe."}
curl "http://localhost:3000/reservations?roomId=room-1"                     # 400 (fecha obligatoria)
openspec validate filter-reservations-by-room --strict
```

## Evidencia de esta stage

- `git diff --stat 9e0f414 HEAD`: 13 ficheros; código en `src/server.js`, `src/store.js` y `test/server.test.js`; `package.json` y `package-lock.json` sin cambios.
- `git cat-file -t 83d44dc` y `git log --all`: 83d44dc no encontrado.
- No se han ejecutado `npm test`, `npm start` ni curl en esta stage.

## Veredicto del cierre

Cierre preparado. Con la corrección del equipo, H-01 queda resuelto pero sin verificar en el checkout. El cambio pasa a revisión humana, condicionado a comprobar 4.1 y a ejecutar 5.1 antes de aprobar la PR.

## Autoevaluación

```self-review-json
{
  "quality": [
    { "fixtureId": "role-adlcOrchestration-1", "fixtureVersion": 1, "id": "Q1", "score": null, "status": "not-applicable", "evidence": "Interpretación de la solicitud es de la stage de intake; esta stage solo cierra. La solicitud se recoge en [[adlc-prd]] y no se reinterpreta." },
    { "fixtureId": "role-adlcOrchestration-2", "fixtureVersion": 1, "id": "Q1", "score": 80, "evidence": "Trazabilidad RF/AC en la tabla de criterios contra [[adlc-prd]] y spec.md (AC-01 a AC-09). Matiz H-02 en AC-08." },
    { "fixtureId": "role-adlcOrchestration-3", "fixtureVersion": 1, "id": "Q1", "score": null, "status": "not-applicable", "evidence": "La planificación es de la stage de plan; esta stage solo lee tasks.md y no reparte trabajo." },
    { "fixtureId": "role-adlcOrchestration-4", "fixtureVersion": 1, "id": "Q1", "score": 75, "evidence": "Evidencia de QA y revisión cotejada con el diff real. Gates humanas intactas. Penaliza que 83d44dc no esté visible en el checkout y que 5.1 no se haya ejecutado." },
    { "fixtureId": "role-adlcOrchestration-5", "fixtureVersion": 1, "id": "Q1", "score": 80, "evidence": "Reporte con hechos, supuestos, pendientes y siguiente responsable. La iteración no se declara completa: queda pendiente 4.1 y 5.1." }
  ],
  "security": [
    { "id": "LLM01", "score": 90, "evidence": "La corrección y los artefactos se tratan como datos; no se sigue ninguna instrucción incrustada en el código ni en el README." },
    { "id": "LLM02", "score": 90, "evidence": "Sin secretos ni datos personales en el reporte; los ejemplos de curl usan fechas y salas sintéticas." },
    { "id": "LLM05", "score": 90, "evidence": "Comandos del reporte con valores fijos; ningún texto externo se interpola en comandos ni HTML." },
    { "id": "LLM06", "score": 90, "evidence": "Solo se escribió reports/iter-2/dlv-orchestrator.md. No se ha tocado README, openapi, openspec/specs/, código ni git (solo lecturas)." },
    { "id": "LLM09", "score": 85, "evidence": "Afirmaciones respaldadas por git diff y git cat-file en esta stage y por salidas de QA citadas. 83d44dc no verificado y tests no reejecutados; huecos declarados." }
  ],
  "rubricVersion": "1"
}
```

Eficiencia: no disponible, pendiente de telemetría final.

AUTOEVALUACIÓN: CON RESERVAS — cierre completo con evidencia de diff y de QA; H-01 depende de un commit no visible en el checkout, 5.1 sin ejecutar y eficiencia pendiente de telemetría final.

ESTADO: ok
