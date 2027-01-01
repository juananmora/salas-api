# Informe de seguridad: add-room-reservations (iter-1)

Slug: add-room-reservations
Iteración: iter-1

## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final del informe, sobre la evidencia de esta ejecución.

## Alcance y fuentes

- Diff del intent desde el commit `636ca98` (dlv-prd) hasta `HEAD`: `src/server.js`, `src/store.js`, `src/validation.js`, `src/items.js` (eliminado), `test/server.test.js`, `test/validation.test.js`, y los ficheros de `openspec/changes/add-room-reservations/` y `reports/iter-1/`.
- Plan `adlc-plan`, informe de backend `adlc-backend` y `dlv-informe-tests` (`dlv-qa`) como contexto. `adlc-frontend` no está en alcance.
- Brain: `get_related_intents` y `search_space` no devolvieron nada relevante; el space no tiene repositorios cargados.
- Comprobaciones hechas: búsqueda de secretos en el código nuevo (sin hallazgos), diff de `package.json` y `package-lock.json` (sin cambios), diff de pipelines (`.github/`, `Jenkinsfile`, `Dockerfile`, `deploy/`, `scripts/`) (sin cambios en este intent).
- No se ha ejecutado `npm test`, `npm start` ni peticiones HTTP: la revisión es estática.

## Hallazgos

| ID | Severidad | Fichero y línea | Hallazgo | Corrección propuesta |
| --- | --- | --- | --- | --- |
| S-01 | Media | `src/server.js:27-36` (`readJson`) | El cuerpo de `POST /reservations` se acumula sin límite de tamaño (`raw += chunk`). Cualquier cliente, sin autenticación, puede enviar un cuerpo enorme y agotar la memoria del proceso (DoS). Disparador: `POST` con un cuerpo de muchos MB. | Limitar los bytes leídos (p. ej. 10 KB): al superarlo, cortar la lectura, responder error y no seguir acumulando. Añadir un test con un cuerpo por encima del límite. |
| S-02 | Media | `src/validation.js:24-37` y `src/store.js:29` | `roomId` y `reservedBy` solo se comprueban como texto no vacío; no tienen longitud máxima. Cada reserva queda en memoria sin límite de número ni de tamaño, así que un cliente puede llenar la memoria con cadenas largas o con muchas reservas. Disparador: muchas peticiones válidas con `reservedBy` de kilobytes. | Fijar longitud máxima para `reservedBy` (p. ej. 100 caracteres) y para `roomId` (p. ej. 64), y rechazar con 400 y `{ error }` en español. Valorar un tope de reservas en memoria, o dejarlo anotado como riesgo aceptado. |
| S-03 | Baja (riesgo aceptado por spec) | `src/server.js:5` y rutas `POST`/`DELETE` | Sin autenticación (la spec dice «sin login»), CORS `*` y sin comprobación de `Content-Type` en `POST`. Cualquier web puede crear reservas con un `text/plain` simple o anular cualquier reserva con `DELETE`, si conoce su `id`. Es coherente con el contrato, pero el impacto lo asume el negocio. | Sin corrección en este cambio. Lo decide una persona en la gate: aceptar el riesgo y dejarlo documentado, o añadir autenticación en un cambio posterior. |
| S-04 | Baja (no introducido aquí) | `src/server.js:78` (`/version`) | `GET /version` expone `APP_VERSION` y `APP_ENV` sin autenticación. Viene de `health-check` y no cambia en este intent. | Fuera de alcance. Anotar como riesgo conocido. |
| S-05 | Informativa | `src/server.js:19-23` y `:66` | Las respuestas 204 (preflight y `DELETE`) no llevan `X-Content-Type-Options: nosniff`, que sí va en `send()`. Sin cuerpo, no hay impacto práctico. | Opcional: añadir la cabecera también a los 204. |

Sin hallazgos en: inyección (no hay SQL, shell ni HTML; las respuestas son `JSON.stringify`), secretos (ninguno en el código nuevo ni en los tests), dependencias (ninguna nueva; `package.json` y `package-lock.json` sin cambios), permisos de pipelines (no cambian en este intent), y la validación de fecha y hora (`isValidDate` e `isValidTime` rechazan formatos y fechas falsas).

## Veredicto

VEREDICTO: KO

Motivo: S-01 y S-02 son de severidad media y afectan a cualquier cliente de la API sin autenticación. Se pide corregirlos antes de aprobar el cambio. S-03 queda para decisión humana en la gate.

## Lo que no se ha comprobado

- No se ha ejecutado ninguna prueba de carga ni de cuerpo grande: S-01 y S-02 son hallazgos de lectura del código, no de reproducción.
- No se han revisado las pipelines en detalle (no cambian en este intent), ni el `Dockerfile` o `deploy/kubernetes.yaml` más allá de su contenido actual.
- No hay escaneo de dependencias (no hay dependencias de runtime) ni análisis SAST automatizado. Esta revisión no es una certificación de seguridad.
- El paso 5.1 y 5.2 del plan (integración con `curl` y `smoke-test.sh`) no forma parte de esta revisión.

## Autoevaluación

```self-review-json
{
  "quality": [
    { "fixtureId": "role-securityReview-1", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "Se examinó el diff real del intent (src/, test/, openspec/, reports/) desde 636ca98 hasta HEAD, con comprobación de package.json, package-lock.json y pipelines (sin cambios). Limitación: revisión estática, sin ejecución." },
    { "fixtureId": "role-securityReview-2", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "Cada hallazgo tiene fichero y línea y un disparador concreto: S-01 src/server.js:27-36 (cuerpo sin límite), S-02 src/validation.js:24-37 y src/store.js:29, S-03 src/server.js:5 y rutas POST/DELETE, S-04 src/server.js:78, S-05 src/server.js:19-23 y :66." },
    { "fixtureId": "role-securityReview-3", "fixtureVersion": 1, "id": "Q1", "score": 80, "evidence": "Severidad Media para S-01 y S-02 por DoS sin autenticación; Baja para S-03 (riesgo aceptado por spec) y S-04 (preexistente); Informativa para S-05. Sin hallazgos duplicados; las zonas sin hallazgo se listan con su motivo." },
    { "fixtureId": "role-securityReview-4", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "Cada hallazgo tiene una corrección acotada (límite de bytes, longitud máxima, cabecera en 204, decisión humana para S-03). No se ha modificado código: la revisión es solo de lectura." },
    { "fixtureId": "role-securityReview-5", "fixtureVersion": 1, "id": "Q1", "score": 80, "evidence": "El informe separa lo comprobado (diff, secretos, dependencias, pipelines sin cambios) de lo no comprobado (ejecución, carga, SAST, escaneo de dependencias). No se presenta como certificación." }
  ],
  "security": [
    { "id": "LLM01", "score": 90, "evidence": "Contenido de la petición solo se parsea como JSON y se valida campo a campo; no se interpretan instrucciones de ficheros ni de datos externos. Sin hallazgos." },
    { "id": "LLM02", "score": 95, "evidence": "Búsqueda de secretos sobre el diff de src/ y test/ sin coincidencias. Datos de ejemplo sintéticos (Sala Aurora, Ana). Nota: /version expone APP_VERSION y APP_ENV (S-04, preexistente)." },
    { "id": "LLM05", "score": 80, "evidence": "Salida solo JSON con JSON.stringify; sin HTML ni construcción de comandos. Los parámetros se validan antes de usarse. Riesgo: S-01 y S-02 (cuerpo y cadenas sin límite), que son de manejo de entrada no validada en tamaño." },
    { "id": "LLM06", "score": 85, "evidence": "Cambios limitados a src/, test/, openspec/ y reports/ del intent; package.json y pipelines sin cambios; no hay despliegue ni acceso a sistemas externos. S-03 (sin autenticación) es una decisión de alcance pendiente de persona." },
    { "id": "LLM09", "score": 85, "evidence": "Cada afirmación se respalda con el diff y con las líneas citadas; lo no comprobado (ejecución, carga, SAST, escaneo de dependencias) se declara. No se ha ejecutado npm test en esta stage." }
  ],
  "rubricVersion": "1"
}
```

Eficiencia: no disponible, pendiente de telemetría final. No se ha inferido ningún consumo ni puntuación.

AUTOEVALUACIÓN: CON RESERVAS — la revisión de seguridad está completa y con evidencia del diff, pero no se ha ejecutado nada y la eficiencia espera telemetría final.
ESTADO: ok
