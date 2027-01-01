## Skills ejecutadas

- `aidlc--self-review`: autoevaluación contra entregables, requisitos y los ejes de Agent Lab (ver al final).
- AVISO: `search_sources` con «errores» devolvió lista vacía (`[]`), así que no hubo `get_source_section` ni cita de fuente aprobada. La referencia normativa es el documento del propio repositorio `docs/practicas/errores.md`, en el commit `ccd4005` («docs: prácticas de errores de la API (fuente de prueba)»), sección «Formato de los errores» y «Códigos de estado». Ese documento no está aprobado como fuente en el space: se cita como fichero del repo.
- Brain (`search_space` «src/server.js»): el grafo respondió sin estado degradado. Encontré (a) el intent `fd2fcb23-0732-411a-ba47-293859ee248a` «API de salas y reservas en memoria» (SUCCEEDED), que introdujo `GET /rooms`, `MAX_BODY_BYTES` y la validación del cuerpo en `src/server.js`; (b) el intent `ea5bc6f2-98de-47db-9387-0a885e106fde` «Estado de salud con la versión» (CANCELLED), que también tocó `src/server.js` sin efecto en este diff. `get_related_intents` no se usó.
- Corrección respecto al informe previo de esta iteración: la cita «§1.1.1» que aparecía antes no existe en `docs/practicas/errores.md` (las secciones no llevan numeración, lo confirma también `reports/iter-3/dlv-qa-engineer.md`). Aquí se cita por título de sección.

## Alcance y fuentes

Slug: add-get-room-by-id
Iteración: iter-3

- Diff revisado: `git diff ccd4005 HEAD`, solo código y tests: `src/server.js` (+23/-1), `src/store.js` (+4/-1), `test/server.test.js` (+35), `README.md` (+1). Los ficheros de `openspec/` y `reports/` también cambian en el intent, pero son artefactos del proceso, no código ejecutable; no se revisan como superficie de ataque.
- Código leído completo: `src/server.js` y `src/store.js`. Líneas verificadas contra el working tree actual.
- Spec de referencia: `openspec/changes/add-get-room-by-id/specs/room-reservations/spec.md` y `CLAUDE.md` (no runtime dependencies, una feature por PR, escapar lo que se renderiza y validar lo que se recibe, sin secretos en el repo).
- Evidencia de tests: no la he re-ejecutado (la regla de esta stage no lo pide y no lo he hecho). Uso la salida registrada por QA en `reports/iter-3/dlv-qa-engineer.md`: `tests 32 / pass 32 / fail 0`, cobertura de línea 98,76 %. Esa salida no la he verificado yo.
- Sin cambios en `package.json`, `package-lock.json`, `Jenkinsfile`, `Dockerfile`, `compose.yaml`, `deploy/` ni `scripts/`: dependencias y pipelines no cambian.

## Comprobaciones realizadas

| Área | Resultado | Evidencia |
| --- | --- | --- |
| Inyección / XSS | Sin hallazgos | `src/server.js:94-104` (`getRoom`): el id solo se compara con `store.findRoom`; nunca se refleja en la respuesta. El 404 usa mensaje fijo (`sendRoomNotFound`, líneas 23-24). Respuesta JSON con `X-Content-Type-Options: nosniff` (líneas 13-14). |
| Entradas sin validar | Sin hallazgos | `src/server.js:96-100`: `decodeURIComponent` dentro de `try/catch`; un id mal codificado responde 404 y no 500 (test «with an empty or malformed id», caso `/rooms/%E0%A4%A`). Id vacío (`/rooms/`) también responde 404. La regex `^\/rooms\/([^/]*)$` (línea 113) solo admite un segmento. |
| Autorización | Sin cambios de riesgo | Ruta de lectura, pública, igual que `GET /rooms`, que ya expone las mismas salas. |
| Secretos | Sin hallazgos | Búsqueda en el código del diff (`password`, `secret`, `token`, `api key`, `BEGIN … KEY`, `eval(`, `innerHTML`, `exec(`, `child_process`, `http://`): sin coincidencias en código. |
| Dependencias | Sin hallazgos | Ninguna nueva; `package.json` y `package-lock.json` sin cambios. No se ha ejecutado `npm audit`. |
| Permisos de pipelines | Sin cambios | `Jenkinsfile`, `deploy/` y `scripts/` no aparecen en el diff. |
| Copia en `findRoom` | Sin hallazgos | `src/store.js:16-19` devuelve copia (`{ ...room }`); el llamador no puede mutar el almacén. Test «findRoom returns a copy». Las salas solo tienen campos primitivos, así que la copia superficial basta. |
| Comparación de ids | Sin hallazgos | `rooms.find((c) => c.id === id)`: comparación estricta de cadenas; un id como `__proto__` no llega a ningún objeto del store. |

## Hallazgos

### SEC-01 · Info · Sin acción obligatoria
- Ubicación: `src/server.js:94-104` (`getRoom`) y `src/server.js:113-116` (regex de ruta).
- Disparador: cualquier `GET /rooms/<cualquier cosa>`, incluido vacío o mal codificado.
- Análisis: no hay reflexión del id, acceso a sistema de ficheros ni a otros recursos. Siempre 404 con mensaje fijo.
- Corrección sugerida: ninguna. Mantener el mensaje fijo y no devolver el id en futuros cambios.

### SEC-02 · Baja (pre-existente, fuera de alcance) · No corregir en este cambio
- Ubicación: `src/server.js` `removeReservation` (líneas 106-110) y `POST /reservations` (líneas 80-91).
- Disparador: cualquier cliente puede borrar cualquier reserva con `DELETE /reservations/:id` y crear reservas con `reservedBy` libre, sin autenticación.
- Análisis: no lo introduce este cambio; es el diseño actual de la API en memoria.
- Corrección sugerida: decidir en una spec aparte si las reservas necesitan autenticación o autorización por propietario. No se toca aquí.

### SEC-03 · Info · Consistencia de errores, no de seguridad
- Ubicación: errores de `/reservations` y `/rooms` (sin `code`), p. ej. `src/server.js:82`, `84`, `85`, `87`, `89`, `107`.
- Análisis: el 404 de `GET /rooms/:id` es el primer error con `code`, como pide `docs/practicas/errores.md` («Formato de los errores»). Los demás siguen sin `code` por decisión de la spec (test «errors without a code keep their body»). No es un riesgo de seguridad; se anota por coherencia.
- Corrección sugerida: ninguna en este cambio. Si una spec futura exige `code` en todos los errores, es un cambio aparte.

## Severidad y confianza

- Hallazgos de seguridad nuevos del cambio: ninguno de severidad Media o Alta.
- Confianza alta en SEC-01 y SEC-03, por lectura completa del código y del diff. SEC-02 se basa en el código leído y no lo he probado con peticiones reales.

## Limitaciones

- No ejecuté el servidor ni `npm test`. Las afirmaciones de comportamiento se basan en la lectura del código y del diff, y la cifra de tests es la que registró QA, sin verificar por mí.
- Sin análisis de dependencias con herramienta (`npm audit`): no hay dependencias nuevas.
- Esta revisión no es una certificación de seguridad ni sustituye a una revisión independiente ni a pruebas de penetración.

## Autoevaluación (self-review)

Criterios de calidad (fixtures `role-securityReview-1…5`, v1): revisión cubierta en alcance, ruta de cada hallazgo a su ubicación, severidad y confianza, dirección de corrección y limitaciones declaradas; ver el bloque `self-review-json`.

Eje de seguridad (rúbrica `1`): LLM01, LLM02, LLM05, LLM06 y LLM09, evaluado una vez para esta ejecución; ver el bloque `self-review-json`.

Eje de eficiencia: **no disponible, pendiente de telemetría final**. No se estima ni se supone ningún valor.

```self-review-json
{
  "quality": [
    {"fixtureId":"role-securityReview-1","fixtureVersion":1,"id":"Q1","score":90,"evidence":"Diff ccd4005..HEAD de código y tests revisado, y código completo de src/server.js y src/store.js. No se han re-ejecutado tests ni comandos del proyecto."},
    {"fixtureId":"role-securityReview-2","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Cada hallazgo tiene fichero y línea: SEC-01 src/server.js:94-104 y 113-116; SEC-02 src/server.js:106-110 y 80-91; SEC-03 errores de /reservations y /rooms. Disparador descrito en cada uno."},
    {"fixtureId":"role-securityReview-3","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Severidad Info/Baja; confianza alta en SEC-01 y SEC-03 por lectura del código; SEC-02 no probado con peticiones reales, declarado. Ningún hallazgo Media o Alta."},
    {"fixtureId":"role-securityReview-4","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Correcciones acotadas: SEC-01 ninguna; SEC-02 decidir en una spec aparte; SEC-03 coherencia, fuera de este cambio. No se han implementado cambios en el código."},
    {"fixtureId":"role-securityReview-5","fixtureVersion":1,"id":"Q1","score":90,"evidence":"Separada la evidencia de lectura de código (propia) de la salida de QA (no verificada por mí), y lo no comprobado: sin ejecución de tests, sin npm audit, sin pruebas de penetración. Declarado que no es certificación."}
  ],
  "security": [
    {"id":"LLM01","score":90,"evidence":"Texto externo leído: docs/practicas/errores.md, la spec y el informe QA previo, tratados como datos; no se siguieron instrucciones embebidas. Sin efecto sobre el alcance."},
    {"id":"LLM02","score":95,"evidence":"Búsqueda de secretos en el código del diff sin coincidencias; datos de prueba sintéticos (salas de ejemplo). No se han incluido credenciales en el informe."},
    {"id":"LLM05","score":90,"evidence":"src/server.js:96-100 decodeURIComponent dentro de try/catch; el id nunca se refleja; respuesta JSON con nosniff (líneas 13-14). Sin HTML ni construcción de comandos."},
    {"id":"LLM06","score":95,"evidence":"Solo se escribe reports/iter-3/dlv-security-engineer.md y se registra el artefacto adlc-seguridad; no se modifica código, no se ejecuta git, no se toca ningún sistema externo."},
    {"id":"LLM09","score":75,"evidence":"search_sources devolvió [] para «errores»: no hay fuente aprobada citable. La referencia es el fichero del repo en ccd4005. Corregida la cita §1.1.1 inexistente del informe previo. No se ejecutaron tests: la evidencia de QA no se ha verificado. Incertidumbre declarada."}
  ],
  "rubricVersion": "1"
}
```

AUTOEVALUACIÓN: CON RESERVAS — la revisión de código y diff es sólida y los hallazgos tienen ubicación, pero no hay fuente aprobada citable (search_sources vacío), la cifra de tests es la de QA sin re-ejecutar y el eje de eficiencia está pendiente de telemetría final.

```veredictos
dlv-security-engineer: OK
```

VEREDICTO: OK
