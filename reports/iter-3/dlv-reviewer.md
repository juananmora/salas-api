Slug: add-get-room-by-id
Iteración: iter-3

## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage, sobre los entregables y la salida ya registrada.

AVISO: `search_sources` con «errores» devuelve `[]` (ninguna fuente aprobada), así que no hay `get_source_section` que citar. La práctica «Formato de los errores» sí existe en el repositorio: `docs/practicas/errores.md`, commit `ccd4005`, sección `## Formato de los errores` (cada error lleva `error` y `code`, p. ej. `SALA_NO_ENCONTRADA`). Esa sección no tiene numeración «§1.1.1»: la referencia de la spec no coincide con el documento.

Brain (`search_space` con «src/server.js»): el intent «API de salas y reservas en memoria» (`fd2fcb23-0732-411a-ba47-293859ee248a`, SUCCEEDED) introdujo `sendError`, `readJson` y el orden 400 → 404 → 409 en `src/server.js`, según `reports/iter-2/dlv-backend-engineer.md`. El intent «Estado de salud con la versión» (`ea5bc6f2-98de-47db-9387-0a885e106fde`, CANCELLED) también tocó `src/server.js`, pero su cambio no está en el código actual. `get_related_intents` no se ha llamado. Brain no devuelve campo `graph` con estado degradado.

## Veredicto

VEREDICTO: KO

Motivo: falta la documentación exigida por RNF-03 / AC-08 y por el propio intent («con sus tests y README»). La tarea 3.1 sigue sin marcar y el diff no toca `README.md`.

## Hallazgos

1. **KO — README sin la ruta nueva (RNF-03, AC-08).** Dónde: `README.md`, tabla de rutas (líneas 7–10); solo aparecen `GET /rooms`, `GET /reservations`, `POST /reservations` y `DELETE /reservations/{id}`. Disparador: leer la tabla tras el cambio. Consecuencia: un cliente no ve `GET /rooms/:id` ni sus respuestas 200 y 404. Cambio necesario: añadir la fila `GET /rooms/:id` con 200 y 404 y marcar 3.1. Evidencia: `git diff a3322469 HEAD -- README.md` vacío; `tasks.md` 3.1 `- [ ]`; informe QA: AC-08 «No cumple».

2. **Menor — contradicción interna en la spec (RNF-01 / AC-06).** La spec dice que «el código modificado está solo en `src/server.js` y `src/store.js`», pero RNF-02 exige tests en `test/server.test.js`, que también se modifica. No bloquea; conviene aclarar el texto de AC-06 en la spec antes de archivar.

3. **Menor — referencia de la práctica.** La spec cita «Formato de los errores … §1.1.1» y el documento no tiene esa numeración. La referencia debe corregirse (p. ej. «`docs/practicas/errores.md` @ccd4005, sección «Formato de los errores»»). No bloquea el código.

4. **Menor — evidencia de QA sin reproducir aquí.** El informe de QA dice que `npm test` da 32/32 y 98,76 % de línea, y que `curl` confirma las respuestas. No he vuelto a ejecutar nada; lo tomo como evidencia de la stage QA y no lo verifico yo. El informe QA indica Node v22 en el workspace frente a `>=24` en `package.json`: sin verificar en CI.

## Lo que sí cumple (verificado en el diff)

- `src/store.js`: `findRoom` devuelve copia; los consumidores (`src/server.js` líneas 75, 85 y 101) solo leen. Sin regresión.
- `src/server.js`: `sendError` añade `code` solo cuando se pasa; los errores existentes conservan su cuerpo (AC-06). Ruta `^/rooms/([^/]*)$` cubre id vacío; `decodeURIComponent` en try/catch evita el 500 (RF-03). `GET /rooms` sin cambios.
- `test/server.test.js`: casos de 200, comparación con el listado, 404 con `code`, id vacío, id mal codificado, errores sin `code` y copia de `findRoom` (AC-01…AC-06).
- `package.json`: sin cambios; sin dependencias nuevas (RNF-01).
- Tareas 1.1–1.3, 2.1–2.4, 4.1 y 4.2 marcadas: coherentes con el diff.

## Preguntas abiertas

- ¿Se aclara AC-06 para permitir el test? (ver hallazgo 2)
- ¿Se corrige la referencia §1.1.1 de la spec? (ver hallazgo 3)
- `openapi.yaml`: decisión pendiente en «Workflow follow-up» de `tasks.md`; fuera de este veredicto.

## No comprobado

Docker, despliegue, `openapi.yaml` y la telemetría de eficiencia (no disponible antes de `send_output`).

## Autoevaluación

```self-review-json
{
  "quality": [
    {"fixtureId":"role-codeReview-1","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Diff contra base a3322469 revisado; consumidores de findRoom (server.js 75, 85, 101) leídos y sin regresión. Consumidores de sendError intactos."},
    {"fixtureId":"role-codeReview-2","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Hallazgo material demostrado con ubicación (README.md líneas 7–10, tasks.md 3.1) y consecuencia (AC-08 sin cumplir). Hallazgos menores marcados como tales."},
    {"fixtureId":"role-codeReview-3","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Convenciones del CLAUDE.md comprobadas (sin dependencias, tests node:test, errores escapados). Sin reparos de estilo."},
    {"fixtureId":"role-codeReview-4","fixtureVersion":1,"id":"Q1","score":70,"evidence":"Separada regresión nueva (ninguna en código) de hallazgos documentales. Cobertura y npm test tomados del informe QA, no reejecutados por mí; declarado."},
    {"fixtureId":"role-codeReview-5","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Un veredicto KO con una sola causa bloqueante (README) y tres menores priorizados; límites declarados."}
  ],
  "security": [
    {"id":"LLM01","score":90,"evidence":"Artefactos y contenido del repositorio tratados como datos; no se siguieron instrucciones embebidas. Las fuentes aprobadas no devolvieron contenido."},
    {"id":"LLM02","score":95,"evidence":"Sin secretos ni datos personales en el informe; solo datos sintéticos de salas de ejemplo."},
    {"id":"LLM05","score":85,"evidence":"Revisada la ruta de id no confiable: decodeURIComponent en try/catch y salida JSON. No es una auditoría de seguridad independiente."},
    {"id":"LLM06","score":90,"evidence":"Solo se escribe reports/iter-3/dlv-reviewer.md. No se ha tocado código, README ni spec; no se ha ejecutado git que cambie el repositorio."},
    {"id":"LLM09","score":85,"evidence":"Declarados: search_sources vacío, get_source_section no usable, §1.1.1 no existe en el documento, QA no reejecutado. Ningún resultado inventado."}
  ]
}
```

Eficiencia: no disponible, pendiente de telemetría final.

AUTOEVALUACIÓN: CON RESERVAS — revisión del diff y de los artefactos con evidencia real; el veredicto KO por README es firme, pero las fuentes aprobadas no están disponibles y la eficiencia queda pendiente de telemetría final.
ESTADO: ok
