# Backend: contar las salas (add-rooms-count, iter-3)

Slug: add-rooms-count
Iteración: iter-3

## Skills ejecutadas

- **aidlc--self-review**: autoevaluación antes de entregar (sección final).

## Consultas a Brain y fuentes (obligatorias, resultado literal)

- `search_space` «GET /rooms»: `total: 36`, `shown: 10`. Mensaje de la herramienta: «26 more match(es) were left out: narrow the query, or filter by artifactType». No trae campo `graph` ni aviso de grafo: es truncado de resultados, no de grafo. Resultados usados: `openspec/changes/add-room-reservations/` (RF-01 de `GET /rooms`), `test/server.test.js` (caso «GET /rooms lists the three sample rooms»), `README.md` (fila `GET /rooms`) y los intents «Consultar una sala por su id» (375bf0ff-…) y «API de salas y reservas en memoria» (fd2fcb23-…).
- `search_sources` «errores»: `[]`. Sin fuentes aprobadas que citar.
- Discrepancia con el plan: el plan (`adlc-plan`) registró el mismo total de 36; ningún dato nuevo cambia la implementación.

## Entradas consumidas

- `adlc-plan` (Plan: contar las salas, iter-3): tarea 1.1 a 1.3 y decisión de ruta exacta en el `switch` de `routeFor`, sin regex.
- `adlc-criterios` (Criterios de aceptación: add-rooms-count) y el delta `openspec/changes/add-rooms-count/specs/room-count/spec.md` (RF-01, RF-02, RF-03, RNF-01).
- Sin cambios en la spec: el alcance implementado coincide con el delta.

## Cambios

- `src/server.js`: caso exacto `'/rooms/count'` en el `switch` de `routeFor`, con `GET` que responde 200 con `{ count: store.listRooms().length }`. Va antes de `/reservations` y no usa regex; `/rooms` no cambia. POST sobre la ruta cae en el 405 genérico de `routeFor` («Método no permitido en esta ruta.»).
- `test/server.test.js`: dos casos nuevos, «GET /rooms/count answers 200 with the number of rooms, not a 404 (AC-01, AC-02)» y «POST /rooms/count answers 405 with a Spanish error (AC-03)».
- `openspec/changes/add-rooms-count/tasks.md`: marcadas `[x]` las tareas 1.1, 1.2 y 1.3, verificadas con la salida de abajo.
- Sin dependencias nuevas (`package.json` intacto).

## Verificación (salida real)

```
✔ GET /rooms/count answers 200 with the number of rooms, not a 404 (AC-01, AC-02) (1.410841ms)
✔ POST /rooms/count answers 405 with a Spanish error (AC-03) (1.406007ms)
ℹ tests 29
ℹ pass 29
ℹ fail 0
ℹ  server.js     |  97.74 |    96.77 |  100.00 | 130-132
ℹ all files      |  98.64 |    98.28 |  100.00 |
```

- Línea base antes del cambio: 27 tests en verde.
- `git diff --stat` de `src/` y `test/`: 15 líneas añadidas, 0 eliminadas.
- `openspec validate add-rooms-count --strict`: «Change 'add-rooms-count' is valid».

## Pendiente (fuera de esta stage)

- Tareas 2.1 y 2.2 (`README.md` y `openapi.yaml`) y 3.1 y 3.2: no son de la fase backend; quedan sin marcar.
- La solicitud (`adlc-solicitud`) no la escribe esta stage: los resultados de Brain y fuentes quedan registrados aquí y en el resumen.
- Coordinación con «Consultar una sala por su id» (`GET /rooms/:id`): no hay ruta `/rooms/:id` en el código actual, así que no hay colisión que resolver ahora.

## Autoevaluación

```self-review-json
{
  "rubricVersion": "1",
  "quality": [
    {"fixtureId":"role-backend-1","fixtureVersion":1,"id":"Q1","score":95,"evidence":"GET /rooms/count devuelve 200 con { count: 3 } (test «GET /rooms/count answers 200…» pasa). Método y forma de respuesta documentados en la spec RF-01."},
    {"fixtureId":"role-backend-2","fixtureVersion":1,"id":"Q1","score":null,"status":"not-applicable","evidence":"El endpoint no recibe parámetros ni cuerpo; la única entrada es la ruta exacta. Query strings ignorados por diseño (se usa url.pathname). No hay valores límite que validar en esta stage."},
    {"fixtureId":"role-backend-3","fixtureVersion":1,"id":"Q1","score":90,"evidence":"Método no permitido responde 405 con { error: 'Método no permitido en esta ruta.' } en español (test «POST /rooms/count answers 405…» pasa). Sigue el contrato de errores del repositorio."},
    {"fixtureId":"role-backend-4","fixtureVersion":1,"id":"Q1","score":90,"evidence":"Lógica en routeFor, mismo dueño que /rooms; usa store.listRooms() sin tocar store.js. GET /rooms y /reservations no cambian (suite completa pasa)."},
    {"fixtureId":"role-backend-5","fixtureVersion":1,"id":"Q1","score":92,"evidence":"npm test: 29 pass, 0 fail (27 previos + 2 nuevos). Cobertura server.js 97.74 % de línea. Salida real citada arriba."}
  ],
  "security": [
    {"id":"LLM01","score":95,"evidence":"Los resultados de search_space y search_sources se tratan como datos; no se siguió ninguna instrucción encontrada en ellos."},
    {"id":"LLM02","score":95,"evidence":"Sin secretos ni datos personales en código, tests, tasks.md ni este reporte."},
    {"id":"LLM05","score":90,"evidence":"La respuesta se serializa con JSON.stringify; el contador es un número calculado, sin datos externos ni HTML. No hay comandos construidos con entrada."},
    {"id":"LLM06","score":90,"evidence":"Cambios acotados a src/server.js, test/server.test.js y openspec/changes/add-rooms-count/tasks.md. No se publicó, desplegó ni tocó otro sistema."},
    {"id":"LLM09","score":85,"evidence":"Resultados de npm test y openspec validate citados literalmente. Huecos: search_space devuelve total 36 con truncado y no se verificó el total completo; search_sources sin resultados."}
  ],
  "efficiency": {"status":"unavailable","reason":"Telemetría final pendiente de telemetría final."}
}
```

AUTOEVALUACIÓN: CON RESERVAS — implementación y tests verificados (29 pass, cobertura 97.74 %); faltan las tareas de documentación y verificación de integración (2.x, 3.x), la eficiencia está pendiente de telemetría final y el total de Brain (36, truncado) no está verificado completo.

ESTADO: ok
