Slug: add-get-room-by-id
Iteración: iter-3

## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage, sobre los entregables y la salida ya registrada.

AVISO: `search_sources` con «errores» devuelve `[]` (ninguna fuente aprobada), así que no hay `get_source_section` que citar. La práctica «Formato de los errores» existe en el repositorio: `docs/practicas/errores.md`, commit `ccd4005`, sección `## Formato de los errores` (cada error lleva `error` y `code`, p. ej. `SALA_NO_ENCONTRADA`). Esa sección no tiene numeración «§1.1.1»: la referencia de la spec no coincide con el documento.

Brain: `search_space` con «src/server.js» devuelve el código del repositorio `juananmora/salas-api` y el trabajo de otros intents. Lo usado: el archivo `openspec/changes/archive/2027-01-01-filter-reservations-by-room/proposal.md` indica que `store.findRoom(id)` ya existía y sirve para el 404; el intent «Estado de salud con la versión» (`ea5bc6f2-98de-47db-9387-0a885e106fde`, CANCELLED) también tocó `src/server.js`, pero no aparece en el diff de este cambio. `get_related_intents` no se ha llamado. Ninguna respuesta de Brain trae campo `graph` degradado.

## Veredicto

VEREDICTO: OK

Motivo: el diff cumple RF-01…RF-03, RNF-01…RNF-03 y AC-01…AC-08. Los hallazgos son menores y no bloquean.

## Verificación ejecutada (salida real de `npm test`)

```
ℹ tests 32
ℹ pass 32
ℹ fail 0
ℹ server.js  | 98.03 | 97.18 | 100.00 | 149-151
ℹ all files  | 98.76 | 98.41 | 100.00 |
```

Las líneas sin cubrir (149-151) son el `catch` de 500 previo, no el código nuevo. `openspec validate add-get-room-by-id --strict`: «Change 'add-get-room-by-id' is valid».

## Lo que cumple (verificado en el diff y en el código)

- `src/store.js`: `findRoom` devuelve copia (`{ ...room }`); los consumidores de `src/server.js` (líneas 75, 85 y 101) solo leen. Sin regresión.
- `src/server.js`: `sendError` añade `code` solo si se pasa; los errores existentes conservan su cuerpo (AC-06, test «errors without a code keep their body»). La ruta `^/rooms/([^/]*)$` cubre el id vacío; `decodeURIComponent` dentro de try/catch evita el 500 (RF-03). `GET /rooms` no cambia.
- `test/server.test.js`: casos 200, comparación con el listado, 404 con `code`, id vacío, id mal codificado, errores sin `code` y copia de `findRoom`. Los tests de 404 fallarían sin el cambio.
- `README.md`: fila `GET /rooms/:id` con 200 y 404 (AC-08, RNF-03). Tarea 3.1 marcada.
- `package.json`: sin cambios; sin dependencias nuevas (RNF-01).
- Tareas 1.1–1.3, 2.1–2.4, 3.1, 4.1 y 4.2 marcadas en `tasks.md`; coherentes con el código y la salida de `npm test`.
- `openspec/specs/room-reservations/spec.md` vivo usa RF-07…RNF-05: no hay colisión de ids con los RF-01…RNF-03 de este cambio.

## Hallazgos

1. **Menor, no bloqueante — referencia de la práctica.** La spec cita «Formato de los errores … §1.1.1» y el documento `docs/practicas/errores.md` (@ccd4005) no tiene esa numeración. Conviene corregir la cita antes de archivar.
2. **Menor, verificar en la PR — `docs/practicas/errores.md`.** La comparación `git diff c59ba31c HEAD` muestra borrada la sección «Trazabilidad (versión 2)». Ningún commit del intent toca ese fichero (`git log c59ba31c..HEAD -- docs/practicas/errores.md` vacío): parece un efecto de que la base no es ancestro de HEAD. Hay que comprobarlo en el diff real contra la rama destino antes de abrir la PR; no debe entrar en este cambio.
3. **Menor, decisión ya anotada — `openapi.yaml`.** No documenta la ruta nueva. Está en «Workflow follow-up» de `tasks.md` como fuera de alcance por defecto; el veredicto no depende de ello.
4. **Menor, ya anotado — ids duplicados entre cambios.** `RF-01…RNF-03` también aparecen en `openspec/changes/add-room-reservations/`. No afecta a la spec viva, pero hay que resolverlo antes de archivar (ver `tasks.md`).

## Preguntas abiertas

- ¿Se corrige la cita §1.1.1 de la spec? (hallazgo 1)
- ¿Se confirma en la PR que `docs/practicas/errores.md` no cambia? (hallazgo 2)
- `openapi.yaml`: decisión pendiente en «Workflow follow-up».

## No comprobado

Docker, despliegue y `scripts/smoke-test.sh`: no se han ejecutado. La eficiencia queda pendiente de telemetría final. El informe de QA (`reports/iter-3/dlv-qa-engineer.md`) no se ha reejecutado más allá de `npm test`.

## Autoevaluación

```self-review-json
{
  "quality": [
    {"fixtureId":"role-codeReview-1","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Diff contra c59ba31c y HEAD revisado; consumidores de findRoom (server.js 75, 85, 101) y de sendError (68–150) leídos sin regresión. Diferencia en docs/practicas/errores.md documentada como hallazgo 2."},
    {"fixtureId":"role-codeReview-2","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Hallazgos con ubicación y consecuencia (hallazgos 1–4). Ninguno material; todos marcados como menores o ya anotados."},
    {"fixtureId":"role-codeReview-3","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Convenciones del CLAUDE.md comprobadas: sin dependencias de runtime, tests node:test, errores con error en español, escape de entrada. openspec validate --strict OK."},
    {"fixtureId":"role-codeReview-4","fixtureVersion":1,"id":"Q1","score":80,"evidence":"npm test ejecutado por mí: 32/32, 98,76 % de línea. Regresiones separadas de pre-existentes: el 500 de líneas 149-151 es previo. Cobertura de 404 y de id mal codificado verificada por nombre de test."},
    {"fixtureId":"role-codeReview-5","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Veredicto OK con tres menores priorizados y límites declarados (PR no revisada, smoke-test no ejecutado)."}
  ],
  "security": [
    {"id":"LLM01","score":90,"evidence":"Contenido de ficheros y artefactos tratado como datos; no se siguieron instrucciones embebidas. search_sources devolvió vacío."},
    {"id":"LLM02","score":95,"evidence":"Sin secretos ni datos personales en el informe; solo datos sintéticos de salas de ejemplo."},
    {"id":"LLM05","score":85,"evidence":"Ruta de id no confiable revisada: decodeURIComponent en try/catch, salida JSON, sin construcción de comandos. No es una auditoría de seguridad independiente."},
    {"id":"LLM06","score":90,"evidence":"Solo se escribe reports/iter-3/dlv-reviewer.md. No se han tocado código, README ni spec; no se ha ejecutado git que cambie el repositorio."},
    {"id":"LLM09","score":85,"evidence":"Declarados: search_sources vacío, get_source_section no usable, §1.1.1 inexistente en el documento, smoke-test no ejecutado. Ningún resultado inventado."}
  ]
}
```

Eficiencia: no disponible, pendiente de telemetría final.

AUTOEVALUACIÓN: CON RESERVAS — diff, tests y spec comprobados con salida real; faltan fuentes aprobadas, la cita §1.1.1 y la revisión de la PR, y la eficiencia queda pendiente de telemetría final.
ESTADO: ok
