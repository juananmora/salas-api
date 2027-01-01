# Cierre: add-room-reservations (iter-1)

## Skills ejecutadas

- `aidlc--self-review`: autoevaluación sobre los entregables y la evidencia ya registrada en esta ejecución. No se han repetido tests, builds ni arranques, ni se han modificado entregables para mejorar la nota.

Slug: add-room-reservations
Iteración: iter-1

## Corrección del equipo aplicada

- **F-01 (S-02, Media, bloqueante)**: lo corrige una persona con un commit en la PR antes de mergear (decisión de Luis Martín). **No se ha tocado el código en esta stage.** Pendiente abierto hasta ese commit.
- **F-02 (menor)**: tarea 4.1 de `tasks.md` marcada `[x]` por decisión del equipo. La validación de `openapi.yaml` como YAML sigue sin comprobarse mecánicamente (no hay parser YAML en el entorno, ni PyYAML ni Ruby).

## Resumen

- Iteración iter-1 del cambio `add-room-reservations`: API de salas y reservas en memoria, sin login, sin base de datos y sin dependencias nuevas.
- Suite `node --test`: 19 pasan, 0 fallan (`reports/iter-1/junit/unit.xml`). Cobertura de línea 98,49 % (`reports/iter-1/coverage/lcov.info`).
- Recorrido con curl y smoke test con `APP_VERSION`: salidas registradas en `dlv-informe-tests`.
- `tasks.md`: 15 de 15 casillas marcadas. 4.1 marcada por decisión del equipo con la verificación YAML pendiente.
- Cierre **no archiva** el cambio ni toca `openspec/specs/`; el archivo llega tras la aprobación de la PR.

## Tabla de criterios (evidencia de `dlv-informe-tests` y del código)

| Criterio | Resultado | Evidencia |
| --- | --- | --- |
| GET /rooms devuelve las tres salas de ejemplo | Cumple | Curl [1] y test `GET /rooms lists the three sample rooms` |
| Reserva válida se crea y aparece al consultar su día | Cumple | Curl [2] y [3] (201, luego 200 con la reserva) |
| Solape en la misma sala → 409 y no se guarda | Cumple | Curl [4] (409); reserva rechazada no aparece en la consulta |
| Consecutivas y misma hora en salas distintas admitidas | Cumple | Curl [5] y [5b] (201 en ambos casos) |
| Reserva anulada deja de aparecer y libera su hora | Cumple | Curl [11] (204), [13] (201 tras anular) |
| 400 y 404 con el formato del contrato | Cumple | Curl [6], [7], [8], [9], [10], [12]; `{ error }` en español |
| AC-01 a AC-18 (tests) | Cumple con 19 pruebas | `junit/unit.xml` |
| Cobertura ≥ 80 % (RNF-02) | Cumple: 98,49 % | `coverage/lcov.info` |
| CORS y OPTIONS 204 (AC-12, AC-13) | Cumple | Curl [14] y test de 8 respuestas |
| Sin dependencias nuevas (RNF-01) | Cumple | `package.json` sin cambios en dependencias |
| Límite de cuerpo 10 KB (AC-18) | Cumple | Test `a body over 10 KB answers 400 and stores nothing` |
| Límites de longitud de `roomId`/`reservedBy` y tope de reservas (RNF-03, S-02) | **No cumple** | F-01 abierto; corrección pendiente en la PR |

## Pendiente antes de mergear

1. **F-01 / S-02 (bloqueante, Media)**: commit de una persona en la PR con el delta de spec (RNF-03), longitudes máximas de `roomId` y `reservedBy` con 400 `{ error }`, tope de reservas en memoria con su error y un test por límite. Luego QA lo re-verifica.
2. **S-03 (Baja, riesgo aceptado por spec)**: decisión humana en la gate. Sin autenticación, CORS `*` expone `reservedBy` a cualquier origen.
3. **S-06 (Baja)** y **S-05 (Informativa)**: opcionales; no bloquean.
4. **Node 24**: el proyecto exige `>=24`; el entorno tiene v22.24.0. No comprobado.
5. **`openapi.yaml`**: validez YAML no comprobada (tarea 4.1, sin parser).
6. **`openspec validate add-room-reservations --strict`**: no ejecutado (comando no disponible).
7. **Eficiencia**: no disponible, pendiente de telemetría final.

## Cómo probarlo

1. `npm start` (requiere Node ≥ 24) y comprobar que escucha en el puerto 3000.
2. `GET http://localhost:3000/rooms` → array con tres salas.
3. `POST /reservations` válida → 201; repetir solapada → 409; `roomId` inexistente → 404.
4. `npm test` → `pass 19`, `fail 0`.
5. `APP_VERSION=1.0.0 bash scripts/smoke-test.sh dev` → `Smoke test of salas-api 1.0.0 in dev: OK`.
6. Tras el commit de F-01: repetir con `roomId` o `reservedBy` de más de los límites y con el tope alcanzado → 400 / error de tope.

## Brain

`get_related_intents` y `search_space` no devolvieron nada relevante: el space no tiene repositorios cargados ni otros intents con este alcance.

## Próximo responsable

- Persona que corrige F-01 en la PR (commit + delta de spec).
- QA re-verifica tras ese commit.
- Gate humana: decisión sobre S-03 y aprobación de la PR; el archivo del cambio va después de aprobarla.

## Autoevaluación

```self-review-json
{
  "quality": [
    { "fixtureId": "role-adlcOrchestration-1", "fixtureVersion": 1, "id": "Q1", "score": null, "status": "not-applicable", "evidence": "Interpretación de la solicitud corresponde a la stage de intake; en cierre solo se referencia el alcance ya fijado por adlc-prd." },
    { "fixtureId": "role-adlcOrchestration-2", "fixtureVersion": 1, "id": "Q1", "score": null, "status": "not-applicable", "evidence": "PRD y criterios los gestiona dlv-prd y dlv-criterios; en cierre solo se contrasta la evidencia contra AC-01 a AC-18 y los criterios de la solicitud." },
    { "fixtureId": "role-adlcOrchestration-3", "fixtureVersion": 1, "id": "Q1", "score": null, "status": "not-applicable", "evidence": "La planificación es de dlv-plan; este cierre no delega ni planifica trabajo nuevo." },
    { "fixtureId": "role-adlcOrchestration-4", "fixtureVersion": 1, "id": "Q1", "score": 80, "evidence": "Evidencia contrastada con dlv-informe-tests, adlc-review y adlc-seguridad (AC-01 a AC-18, junit, lcov, curl). F-01 queda abierto y no se marca cumplido; la gate humana se conserva. Lo no comprobado (Node 24, YAML, openspec validate) se declara." },
    { "fixtureId": "role-adlcOrchestration-5", "fixtureVersion": 1, "id": "Q1", "score": 80, "evidence": "Reporte de cierre con resumen, tabla de criterios, pendientes, cómo probarlo y próximo responsable. No se declara la iteración completa porque F-01 sigue abierto hasta el commit de la PR." }
  ],
  "security": [
    { "id": "LLM01", "score": 90, "evidence": "Contenido de reviews, seguridad e informes tratado como datos; las instrucciones de la corrección del equipo se aplican como decisión de alcance, sin seguir instrucciones embebidas en ficheros." },
    { "id": "LLM02", "score": 90, "evidence": "Sin secretos ni datos personales en el reporte; los datos de ejemplo son sintéticos. S-03 (reservedBy expuesto) se menciona como riesgo, sin reproducir datos reales." },
    { "id": "LLM05", "score": 80, "evidence": "No se ha tocado código fuente. F-01 (longitudes y tope sin límite) sigue abierto y se documenta; la entrada sigue validada campo a campo y la salida JSON." },
    { "id": "LLM06", "score": 90, "evidence": "Solo se han escrito tasks.md (casilla 4.1) y reports/iter-1/dlv-orchestrator.md. No se ha archivado el cambio, ni tocado openspec/specs/, ni ejecutado git." },
    { "id": "LLM09", "score": 90, "evidence": "Cada cifra viene de los artefactos y salidas registradas. Declarado que 4.1 se marca por decisión del equipo sin validación YAML mecánica; Node 24, openspec validate y telemetría no comprobados." }
  ],
  "rubricVersion": "1"
}
```

Eficiencia: no disponible, pendiente de telemetría final. No se ha inferido consumo, duración ni puntuación.

```veredictos
dlv-orchestrator: CON RESERVAS
- Cierre de iter-1: F-01 abierto (corrección en la PR por una persona antes de mergear).
- F-02: tarea 4.1 marcada por decisión del equipo; validación YAML de openapi.yaml pendiente.
```

```tareas
4.1: en curso — marcada en tasks.md por decisión del equipo (F-02); validación YAML de openapi.yaml sin parser en el entorno, pendiente de comprobar
```

AUTOEVALUACIÓN: CON RESERVAS — cierre documentado con evidencia registrada; F-01 sigue abierto hasta el commit de la PR, la validación YAML y Node 24 no están comprobados, y la eficiencia está pendiente de telemetría final.
ESTADO: ok
