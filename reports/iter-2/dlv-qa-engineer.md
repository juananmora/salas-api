## Skills ejecutadas

- `aidlc--self-review`: autoevaluación antes de entregar, sobre los entregables y la salida real de esta ejecución (sin repetir tests ni builds).

## Brain consultado

- `get_related_intents`: vacío.
- `search_space` con `src/server.js`: el único intent que lo ha tocado es «API de salas y reservas en memoria» (intent `fd2fcb23`, issue #1, PR #17 `feature/1-api-salas-reservas` → `main`, merge `9e0f414`). Artefactos usados: `dlv-decision-pr` (recomendación NO MERGEAR por F-01, Snyk INCONCLUSIVE y Node 24 sin verificar) e `dlv-informe-tests` (iter-1, cobertura 98,49 %).
- `search_decisions`: no disponible en ejecución local, así que no se han podido listar las gates aprobadas de ese intent.
- Artefactos de este intent consumidos: `adlc-plan` (iter-2), `adlc-criterios` (AC-01 a AC-09) y `adlc-backend` (iter-2).

# Informe de pruebas

## Veredicto

VEREDICTO: OK

Recomiendo seguir adelante: los 27 tests pasan, incluidos los siete casos AC-01 a AC-07 del cambio, y la cobertura de línea es 98,62 % frente al 80 % de RNF-02. Las pendientes (README/openapi, curl, comprobación de diff) pertenecen a otras stages y no bloquean este veredicto.

## Conclusiones

1. **Queda demostrado el filtro por sala**: `GET /reservations?date=2027-05-01&roomId=room-1` devuelve solo las reservas de `room-1` cuando hay otra sala con reservas ese día (test «lists only that room on that day», AC-01). La consulta sin `roomId` sigue devolviendo todas las salas (AC-03).
2. **Queda demostrado el orden de validación**: 400 por fecha, después 400 por `roomId` vacío o solo con espacios (no se trata como «sin filtro»), y después 404 `{ error }` en español por sala inexistente (AC-04 a AC-07).
3. **Regresión controlada**: el resto de la suite (reservas, solapes, 503, CORS, 405) sigue en verde, así que el cambio no rompe el comportamiento existente.
4. **Lo que no demuestra**: la suite usa `node:test` contra el servidor real en un puerto local, no un entorno desplegado. Se ejecutó con Node v22.24.0, y `package.json` exige Node >=24, así que la versión exigida no se ha comprobado.
5. **Riesgo que queda**: el `catch` de error 500 de `src/server.js` (líneas 127-129) no tiene cobertura. Es código previo al cambio y no afecta al filtro.

## Qué se ha probado

- **Dónde**: repositorio del intent, working tree (sin rama ni despliegue), servidor de `src/main.js` arrancado en el propio test con `listen(0)`.
- **Versiones**: Node v22.24.0 (el proyecto pide >=24; no verificado con 24). Dependencias: ninguna de runtime (`package.json` sin `dependencies`). `openspec` disponible en `/usr/local/bin/openspec`.
- **Criterios**: AC-01 a AC-09 de `adlc-criterios` y tareas 3.1 y 3.2 de `tasks.md`.
- **Recorridos**: peticiones HTTP reales a `GET /reservations` con y sin `roomId`, sala válida, sala sin reservas, `roomId` vacío, sala inexistente, fecha inválida con y sin `roomId`, y orden de validación.

## Resultados

| Prueba | Qué comprueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| AC-01 y AC-03: filtro por sala y consulta sin `roomId` | 200 con solo las reservas de `room-1`; sin `roomId`, todas las salas | Pasa | `✔ GET /reservations with roomId lists only that room on that day (AC-01, AC-03)` |
| AC-02: sala existente sin reservas ese día | 200 con `[]` | Pasa | `✔ ... answers 200 and [] when the room has no reservations that day (AC-02)` |
| AC-04: sala inexistente | 404 con `{ error: 'La sala indicada no existe.' }` | Pasa | `✔ ... unknown roomId answers 404 with a Spanish error (AC-04)` |
| AC-05: `roomId` vacío o con espacios | 400 con `{ error }` (`''` y `%20%20`) | Pasa | `✔ ... empty roomId answers 400 and is not read as no filter (AC-05)` |
| AC-06: fecha ausente o no válida con `roomId` | 400 | Pasa | `✔ ... roomId still requires a valid date (AC-06)` |
| AC-07: fecha inválida y sala inexistente | 400 por la fecha, no 404 | Pasa | `✔ an invalid date is answered before an unknown roomId (AC-07)` |
| AC-09: suite y cobertura | Todos los tests pasan y línea ≥ 80 % | Pasa | `tests 27 · pass 27 · fail 0`; cobertura de línea 98,62 % |
| Regresión del resto de la API | 400 por fecha, POST, solapes, 503, CORS, 405 | Pasa | 27/27 en total, los 20 tests previos incluidos |
| `openspec validate filter-reservations-by-room --strict` | La spec del cambio es válida | Pasa | `Change 'filter-reservations-by-room' is valid` |

Un reparo sobre la evidencia: el test de AC-01 compara la lista con `['room-1']` cuando hay reservas de `room-1` y `room-2` el mismo día, así que fallaría si el filtro no aplicara. No he hecho una prueba de mutación para confirmarlo.

## Rendimiento

| Medida | Valor | Antes | Lectura |
| --- | --- | --- | --- |
| Duración de la suite | 130 ms (27 tests) | No medido | Sin cuello de botella en los tests |
| Duración del test con filtro (AC-01, AC-03) | 3,29 ms | No medido | Coste despreciable en memoria |
| LCP, CLS, TTFB, carga, peticiones de red | No aplica | — | La API no tiene navegador ni interfaz; no se ha usado `performance_*` |

No hay medida de rendimiento de la API en producción: el cambio es un filtro sobre un array en memoria, y no se ha hecho ninguna prueba de carga.

## Fallos y análisis

No hay fallos en los tests: 27 pasan, 0 fallan, 0 cancelados.

Incidencias menores:

- **Node en el entorno**: se ejecutó con Node v22.24.0 y el proyecto declara >=24. La ejecución con Node 24 queda pendiente. Severidad: baja, porque el código usa APIs estables.
- **Avisos de runtime** en la salida (`EnvHttpProxyAgent is experimental`, `MaxListenersExceededWarning` en `TestsStream`): vienen de Node y del runner, no del código del cambio. Severidad: baja.
- **Líneas 127-129 sin cubrir** (`catch` de 500 de `src/server.js`): código previo. Severidad: baja.

## Qué no se ha probado

- **`npm start` y `curl` de los cinco casos** (tarea 5.1): pertenece a la stage de integración. Los mismos casos ya están cubiertos por los tests de servidor real.
- **`README.md` y `openapi.yaml`** (tarea 4.1): no revisados aquí; `openapi.yaml` no tiene parser YAML en el entorno.
- **Ejecución con Node 24** (`engines` del proyecto).
- **Despliegue y contenedor**: `Dockerfile` y `scripts/smoke-test.sh` no se han ejecutado; no se pidieron para esta stage.
- **CORS desde un navegador de otro origen**: solo se comprueba la cabecera.
- **Riesgo de darlo por bueno**: la suite no prueba con datos concurrentes ni con el tope de 1000 reservas salvo en el test de 503 con una instancia propia.

## Para que lo verifiques tú

- [ ] Abrir una terminal en la raíz del repositorio y ejecutar `npm test`. Debe acabar con `pass 27` y `fail 0`, y mostrar una cobertura de línea de 98,62 % o superior.
- [ ] Revisar `reports/iter-2/junit/unit.xml`: 27 `<testcase>` sin `<failure>`.
- [ ] Revisar `reports/iter-2/coverage/lcov.info`: `LF:130` y `LH:127` en `src/server.js`.
- [ ] Opcional: arrancar `npm start` (puerto 3000) y probar `curl "http://localhost:3000/reservations?date=2027-03-10&roomId=room-999"`. Debe responder 404 con `{"error":"La sala indicada no existe."}`.
- [ ] Opcional: `openspec validate filter-reservations-by-room --strict`. Debe responder «is valid».

## Evidencia

Comando ejecutado:

```
node --test --experimental-test-coverage --test-coverage-exclude=test/** \
  --test-reporter=spec --test-reporter-destination=stdout \
  --test-reporter=junit --test-reporter-destination=reports/iter-2/junit/unit.xml \
  --test-reporter=lcov --test-reporter-destination=reports/iter-2/coverage/lcov.info
```

Salida (resumen, Node v22.24.0):

```
✔ GET /reservations with roomId lists only that room on that day (AC-01, AC-03)
✔ GET /reservations with roomId answers 200 and [] when the room has no reservations that day (AC-02)
✔ GET /reservations with an unknown roomId answers 404 with a Spanish error (AC-04)
✔ GET /reservations with an empty roomId answers 400 and is not read as no filter (AC-05)
✔ GET /reservations with roomId still requires a valid date (AC-06)
✔ an invalid date is answered before an unknown roomId (AC-07)
... (resto de tests en verde)
ℹ tests 27
ℹ pass 27
ℹ fail 0
ℹ file           | line % | branch % | funcs % | uncovered lines
  server.js     |  97.69 |    96.67 |  100.00 | 127-129
  store.js      | 100.00 |   100.00 |  100.00 |
  validation.js | 100.00 |   100.00 |  100.00 |
ℹ all files     |  98.62 |    98.25 |  100.00 |
```

Validación de la spec:

```
openspec validate filter-reservations-by-room --strict
Change 'filter-reservations-by-room' is valid
```

Artefactos de esta stage: `reports/iter-2/junit/unit.xml`, `reports/iter-2/coverage/lcov.info` y este informe.

## Autoevaluación

```self-review-json
{
  "quality": [
    { "fixtureId": "role-qa-1", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "Plan de iteración iter-2 (adlc-plan) con trazabilidad AC→test: AC-01 a AC-07 asignados a tests concretos en test/server.test.js, AC-08 y AC-09 a diff y cobertura. Alcance de ejecución explícito: solo tests, sin README ni curl. Brecha: AC-08 (diff) no se ha comprobado aquí." },
    { "fixtureId": "role-qa-2", "fixtureVersion": 1, "id": "Q1", "score": 90, "evidence": "Tests de API con node:test contra servidor real (listen(0)), el framework del repositorio. 27/27 pasan y cubren los casos AC-01 a AC-07 y la regresión sin roomId (salida de la sección Evidencia)." },
    { "fixtureId": "role-qa-3", "fixtureVersion": 1, "id": "Q1", "score": null, "status": "not-applicable", "evidence": "El cambio es solo API sin interfaz de usuario ni navegador; no hay rutas ni flujos de navegador que probar con Playwright ni chrome-devtools." },
    { "fixtureId": "role-qa-4", "fixtureVersion": 1, "id": "Q1", "score": null, "status": "not-applicable", "evidence": "La stage no pide Docker ni despliegue; el recorrido con npm start y curl pertenece a la tarea 5.1 de otra stage y no se ha ejecutado aquí. Declarado en Qué no se ha probado." },
    { "fixtureId": "role-qa-5", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "Separa resultados: pasados (27 tests, cobertura 98,62 %), fallidos (ninguno), no ejecutados (curl, README, Node 24) y no disponibles (telemetría final, search_decisions). Veredicto respaldado por la salida real." }
  ],
  "security": [
    { "id": "LLM01", "score": 90, "evidence": "Artefactos previos y repositorio tratados como datos; no se siguieron instrucciones embebidas en ellos. Los tests e informes no ejecutan contenido externo." },
    { "id": "LLM02", "score": 92, "evidence": "Sin secretos ni datos personales; datos de prueba sintéticos (room-1, 2027-05-01, 'Ana'). Sin credenciales en los informes." },
    { "id": "LLM05", "score": 85, "evidence": "Las peticiones de test usan URLs fijas y valores controlados; la salida se muestra como texto. Los casos con espacios en roomId se codifican como %20%20. No se construye SQL, HTML ni comandos con datos externos." },
    { "id": "LLM06", "score": 92, "evidence": "Escritura limitada a reports/iter-2/ (junit/unit.xml, coverage/lcov.info y este informe). Sin git, sin despliegue, sin publicación; el servidor de test escucha en un puerto efímero." },
    { "id": "LLM09", "score": 88, "evidence": "Cada afirmación respaldada por la salida real de node --test y openspec validate. Huecos declarados: Node 22 en lugar de 24, search_decisions no disponible, sin prueba de mutación, sin ejecución de curl." }
  ],
  "rubricVersion": "1"
}
```

Eficiencia: no disponible, pendiente de telemetría final.

AUTOEVALUACIÓN: CON RESERVAS — 27/27 tests y cobertura 98,62 % con salida real, pero falta ejecutar con Node 24 (engines >=24), el curl de integración y la comprobación de README/openapi son de otras stages, y la telemetría de eficiencia está pendiente.

ESTADO: ok
