## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final del informe, sobre la evidencia de esta ejecución (sin repetir la stage, sin ejecutar tests ni peticiones, sin modificar entregables).

Slug: add-room-reservations
Iteración: iter-1

## Alcance y fuentes

- Diff del intent desde `b0999c8` (dlv-qa, base de la iteración) hasta `HEAD`: `src/server.js`, `scripts/smoke-test.sh`, `test/server.test.js`, `README.md`, `openapi.yaml`, `openspec/changes/add-room-reservations/` y `reports/iter-1/`. Además se leyó el código completo de `src/` (`main.js`, `server.js`, `store.js`, `validation.js`).
- Pipelines, contenedor y despliegue (`Jenkinsfile`, `.github/workflows/*`, `Dockerfile`, `compose.yaml`, `deploy/kubernetes.yaml`, `scripts/deploy.sh`): revisados, sin cambios en este intent.
- Entradas: `adlc-plan` (tareas y diseño), `adlc-backend` (iteración 2 del backend, con la corrección de la revisión) y `dlv-informe-tests` (`dlv-qa`). `adlc-frontend` no está en alcance y no se ha usado.
- Iteración anterior de este informe (commit `8dbe5ac`, KO con S-01 y S-02): se re-evalúa cada hallazgo contra el código actual.
- Brain: `get_related_intents` y `search_space` no devolvieron nada; el space no tiene repositorios cargados.
- Comprobaciones hechas (estáticas): búsqueda de secretos y credenciales en el diff (sin coincidencias); `package.json` y `package-lock.json` sin cambios (sin dependencias nuevas); pipelines sin cambios; test del límite de 10 KB y test de CORS presentes en `test/server.test.js` (líneas 118 y 182).
- No se ha ejecutado `npm test`, `npm start` ni peticiones HTTP en esta stage. La evidencia de ejecución es la que ya registró `dlv-informe-tests` (dlv-qa).

## Seguimiento de la iteración anterior

| ID | Estado | Evidencia |
| --- | --- | --- |
| S-01 (Media) cuerpo sin límite | **Cerrado.** `MAX_BODY_BYTES = 10 * 1024` en `src/server.js:8`; `readJson` deja de acumular al superar el límite y responde 400 `{ error }` (`src/server.js:36-50`). Test en `test/server.test.js:118`. Ver S-06 sobre el detalle de la implementación. |
| S-02 (Media) `roomId`/`reservedBy` y número de reservas sin límite | **Abierto.** La iteración 2 lo declara como decisión de alcance (R-04 del backend). Ver hallazgo S-02. |
| S-03 (Baja, riesgo aceptado) sin autenticación, CORS `*` | **Sin cambios.** Sigue siendo una decisión de negocio por la spec («sin login»). |
| S-04 (Baja, preexistente) `/version` expone versión y entorno | **Sin cambios.** Fuera de alcance de este intent. |
| S-05 (Informativa) 204 sin `nosniff` | **Sin cambios.** Ver S-05 abajo. |

## Hallazgos

| ID | Severidad | Fichero y línea | Hallazgo | Corrección propuesta |
| --- | --- | --- | --- | --- |
| S-02 | Media | `src/validation.js:24-37` (`parseReservation`) y `src/store.js:27-31` (`addReservation`) | `roomId` y `reservedBy` solo se comprueban como texto no vacío, sin longitud máxima. Además, el almacén no tiene tope de reservas. Disparador: cualquier cliente, sin autenticación, envía `POST /reservations` válidos en bucle o con `reservedBy` de 10 KB (el límite de S-01); la memoria del proceso crece sin límite. Con S-01 cerrado, el tamaño por petición está acotado, pero el número de reservas no. | Cambiar primero el delta de spec (RNF-03 o un requisito nuevo con su escenario) y después el código: longitud máxima de `roomId` (p. ej. 64) y de `reservedBy` (p. ej. 100) con 400 `{ error }`, y un tope de reservas en memoria con su respuesta de error. Test para cada límite. Alternativa válida: aceptar el riesgo por escrito en la gate, como en S-03. |
| S-06 | Baja | `src/server.js:36-50` (`readJson`) | Al superar el límite se descarta el contenido pero la respuesta 400 solo se envía en `end`, es decir, cuando el cliente termina de subir el cuerpo completo. Un cuerpo muy grande se lee entero (consumo de ancho de banda y tiempo de conexión), y la conexión queda abierta. Disparador: `POST /reservations` con un cuerpo de cientos de MB. No compromete la memoria, pero sí permite mantener conexiones ocupadas. | Responder 400 en cuanto se supere el límite y cerrar la conexión (`res.setHeader('Connection', 'close')` y `req.destroy()` tras enviar la respuesta), o usar `req.socket.setTimeout`. Añadir un test con envío parcial o cabecera `Content-Length` grande. |
| S-03 | Baja (riesgo aceptado por spec) | `src/server.js:5` (CORS `*`), `:89` y `:101` (`DELETE` y `POST` sin autenticación ni comprobación de `Content-Type`) | Cualquier sitio web puede leer en `GET /reservations` el nombre de las personas que reservan (`reservedBy`, dato personal), crear reservas con un `text/plain` simple o anular cualquier reserva si conoce su `id`. Es coherente con el contrato («sin login»), pero el impacto lo asume el negocio. | Sin corrección en este cambio. Decisión humana en la gate: aceptar el riesgo documentándolo, o añadir autenticación y filtrado de datos personales en un cambio posterior. |
| S-04 | Baja (preexistente) | `src/server.js:94-95` (`/version`) | `GET /version` expone `APP_VERSION` y `APP_ENV` sin autenticación. Viene de `health-check` y no cambia aquí. | Fuera de alcance. Anotar como riesgo conocido. |
| S-05 | Informativa | `src/server.js:21-28` (`sendPreflight`) y `:82` (`removeReservation`) | Las respuestas 204 no llevan `X-Content-Type-Options: nosniff`, que sí va en `send()`. Sin cuerpo no hay impacto práctico. | Opcional: añadir la cabecera a los 204. |

Sin hallazgos en:
- **Inyección**: no hay SQL, shell ni HTML. Las respuestas se generan con `JSON.stringify`. `parseReservation` extrae solo los cinco campos permitidos, así que no hay asignación masiva de campos ni prototype pollution.
- **Rutas y parámetros**: el `id` de `DELETE /reservations/{id}` se compara como cadena con `Map`/array, sin decodificación ni acceso a ficheros. Método no admitido → 405; ruta desconocida → 404.
- **Fecha y hora**: `isValidDate` rechaza formatos y fechas falsas (`2027-02-30`); `isValidTime` exige `HH:MM` de 00:00 a 23:59. Las horas se comparan como texto ya normalizado.
- **Secretos**: ninguno en el diff ni en los tests. Los datos de ejemplo son sintéticos.
- **Dependencias**: ninguna nueva; `package.json` y `package-lock.json` sin cambios. No hay escaneo de dependencias de runtime porque no existen.
- **Pipelines y contenedor**: `.github/workflows/*`, `Jenkinsfile`, `Dockerfile` y `deploy/kubernetes.yaml` sin cambios en este intent. Se mantienen `USER 1000`, `runAsNonRoot`, `automountServiceAccountToken: false` y `capabilities: drop [ALL]`.

## Veredicto

VEREDICTO: KO

Motivo: S-02 (Media) sigue abierto. Un cliente sin autenticación puede hacer crecer la memoria del proceso sin límite de número de reservas ni de longitud de `roomId`/`reservedBy`. S-01 queda cerrado. El paso de KO a OK requiere una de estas dos salidas, que decide una persona en la gate: (a) corregir S-02 con su cambio de spec previo, o (b) aceptar el riesgo por escrito. S-03 sigue siendo una decisión humana.

## Lo que no se ha comprobado

- No se ha ejecutado ninguna prueba de carga ni de cuerpo grande; S-01, S-02 y S-06 son hallazgos de lectura del código. El test del límite de 10 KB existe, pero no se ha vuelto a ejecutar aquí.
- No hay análisis SAST automatizado ni escaneo de dependencias en este entorno. La revisión no es una certificación de seguridad.
- El comportamiento de CORS y de navegador real no se ha probado aquí; se apoya en los tests y en la verificación con curl de `dlv-informe-tests`.
- No se ha revisado en detalle el código de la web consumidora (otro repositorio). Debe escapar el `reservedBy` al renderizar para evitar XSS; esto queda como recomendación para ese repositorio.

## Autoevaluación

```self-review-json
{
  "quality": [
    { "fixtureId": "role-securityReview-1", "fixtureVersion": 1, "id": "Q1", "score": 88, "evidence": "Revisado el diff real desde b0999c8 hasta HEAD, el código completo de src/ y los pipelines, Dockerfile y manifiestos de despliegue (sin cambios). Comprobado package.json y package-lock.json. Limitación: revisión estática, sin ejecución." },
    { "fixtureId": "role-securityReview-2", "fixtureVersion": 1, "id": "Q1", "score": 90, "evidence": "Cada hallazgo tiene fichero y línea y un disparador concreto: S-02 validation.js:24-37 y store.js:27-31; S-06 server.js:36-50; S-03 server.js:5, :89, :101; S-04 server.js:94-95; S-05 server.js:21-28 y :82." },
    { "fixtureId": "role-securityReview-3", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "S-02 Media (memoria sin límite sin autenticación); S-06 Baja (conexión ocupada, sin impacto en memoria); S-03 Baja por riesgo aceptado por spec con impacto en datos personales; S-04 Baja preexistente; S-05 Informativa. S-01 se marca cerrado con evidencia, no se cuenta como hallazgo nuevo." },
    { "fixtureId": "role-securityReview-4", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "Cada hallazgo tiene una corrección acotada (límite de longitud y tope de reservas con su escenario de spec previo; cierre de conexión en S-06; cabecera en 204 para S-05). No se ha modificado código: la revisión es solo de lectura." },
    { "fixtureId": "role-securityReview-5", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "El informe separa lo comprobado (diff, secretos, dependencias, pipelines sin cambios, existencia del test de 10 KB y del test de CORS) de lo no comprobado (ejecución, carga, SAST, escaneo de dependencias, navegador). No se presenta como certificación." }
  ],
  "security": [
    { "id": "LLM01", "score": 90, "evidence": "El cuerpo solo se parsea como JSON y se valida campo a campo; ninguna instrucción de ficheros ni de datos externos se interpreta. Sin hallazgos." },
    { "id": "LLM02", "score": 85, "evidence": "Sin secretos en el diff. Hallazgo S-03: reservedBy (nombres) se expone a cualquier origen por CORS *, riesgo aceptado por spec y pendiente de decisión humana. S-04 preexistente." },
    { "id": "LLM05", "score": 80, "evidence": "Salida solo JSON con JSON.stringify, sin HTML ni construcción de comandos. Entrada acotada en tamaño (10 KB, S-01 cerrado) pero sin longitud máxima en roomId/reservedBy ni tope de reservas (S-02 abierto). S-06 sobre el manejo de cuerpos rechazados." },
    { "id": "LLM06", "score": 90, "evidence": "Cambios dentro de src/, test/, scripts/smoke-test.sh, README.md, openapi.yaml y el cambio OpenSpec. Esta stage no despliega, no escribe en sistemas externos y no ejecuta el código." },
    { "id": "LLM09", "score": 85, "evidence": "Cada afirmación se respalda con líneas citadas del código y con el test existente; lo no comprobado (ejecución, carga, SAST, escaneo de dependencias, navegador) se declara. No se ha repetido la ejecución de npm test." }
  ],
  "rubricVersion": "1"
}
```

Eficiencia: no disponible, pendiente de telemetría final. No se ha inferido consumo, duración ni puntuación.

AUTOEVALUACIÓN: CON RESERVAS — revisión completa del diff y del código con evidencia de líneas; S-01 cerrado y S-02 abierto con veredicto KO; sin ejecución en esta stage; eficiencia pendiente de telemetría final.
ESTADO: ok
