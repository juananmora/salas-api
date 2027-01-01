## Skills ejecutadas

- `aidlc--self-review`: autoevaluación contra entregables, código real y los ejes de Agent Lab (calidad, seguridad, eficiencia), al final de la stage.

Slug: filter-reservations-by-room
Iteración: iter-2
Fuentes: [[adlc-plan]] (tareas 1.1 a 2.2), [[adlc-backend]] (iter-2), [[dlv-informe-tests]] (iter-2) y [[adlc-criterios]] (AC-01 a AC-09).

## Brain consultado

- `search_space` con `roomId security validation`: intent fd2fcb23 «API de salas y reservas en memoria» (issue #1, PR #17 `feature/1-api-salas-reservas` → `main`, merge `9e0f414`). Artefactos usados: `adlc-seguridad` de ese intent (iter-1, S-02: `roomId` y `reservedBy` sin límite de longitud ni tope de reservas), `dlv-revision-pr` (CAMBIOS por F-01) y `dlv-decision-pr` (NO MERGEAR). Según el commit `9d57240`, incluido en la base, el límite de longitud de `roomId` y `reservedBy` ya está en `main`; no he revisado su detalle en `validation.js`.
- `search_decisions`: no disponible en ejecución local; no se han podido listar las gates aprobadas de ese intent.

## Alcance revisado

- Diff de la rama del intent frente a la base `9e0f414`: `src/server.js` (+9/-2), `src/store.js` (+7/-1), `test/server.test.js` (+48) y reportes de `reports/iter-2/`.
- Comprobado sin cambios: `package.json`, `package-lock.json`, `Jenkinsfile`, `deploy/`, `scripts/`, `.github/`, `Dockerfile` y `compose.yaml` (`git diff --quiet` sin diferencias).
- Búsqueda de patrones de secretos y rutas locales en el diff (`password`, `secret`, `token`, `api key`, claves privadas, `AKIA`, `/home/`, `/data/tmp`, `/Users/`): sin coincidencias reales.
- No he ejecutado `npm test` ni `npm start`: es una revisión estática. Las cifras de tests vienen de `dlv-informe-tests` (27/27, 98,62 % de línea) y no las he vuelto a comprobar.

## Controles revisados

| Control | Evidencia en el código | Resultado |
| --- | --- | --- |
| Inyección (SQL, comandos, código) | `src/store.js:21`: `roomId` solo se compara con `===` contra arrays en memoria; no hay consulta, shell ni `eval` | Sin hallazgo |
| XSS / salida insegura | `src/server.js:10-17`: respuesta JSON con `Content-Type: application/json` y `X-Content-Type-Options: nosniff`; `roomId` no se refleja en ningún mensaje (`server.js:63,68,70` son textos fijos) | Sin hallazgo |
| Validación de entrada | `src/server.js:61-70`: fecha validada antes que `roomId`; `roomId` vacío o solo espacios → 400; sala inexistente → 404 con `findRoom` por igualdad exacta (`store.js:16`) | Sin hallazgo |
| Autorización | `GET /reservations` es público por diseño (CORS `*`, sin autenticación, igual que antes del cambio); el cambio no amplía el acceso | Sin cambio de superficie |
| Denegación de servicio | Filtro lineal sobre como máximo 1000 reservas (`store.js:33`); `roomId` sin límite en GET solo comparado, nunca almacenado | Sin hallazgo relevante (ver S-02) |
| Dependencias | Sin cambios en `package.json` ni en `package-lock.json` | Sin dependencias nuevas |
| Secretos | Búsqueda de patrones en el diff: ninguno. Los datos de test son sintéticos (`room-1`, `2027-05-01`, `Ana`) | Sin hallazgo |
| Permisos de pipelines | `Jenkinsfile`, `deploy/`, `scripts/` y `.github/` sin cambios | Sin cambio |

## Hallazgos

### S-01 · Media · exposición de `reservedBy` sin autenticación (pre-existente)

- **Fichero y línea:** `src/store.js:34-37` guarda `reservedBy`; `src/store.js:18-22` lo devuelve en `listReservationsByDate`; `src/server.js:71` lo envía en la respuesta de `GET /reservations`.
- **Disparador:** cualquier cliente anónimo pide `GET /reservations?date=...` (con o sin `roomId`) y recibe el nombre o identificador de quien reserva.
- **Impacto:** dato personal expuesto públicamente. No lo introduce este cambio: la consulta por día ya devolvía `reservedBy` antes. El filtro por sala solo reduce lo que se devuelve.
- **Confianza:** alta (lectura directa del código).
- **Corrección sugerida:** decisión de producto fuera de este cambio: o bien omitir `reservedBy` en la respuesta de `GET`, o bien exigir autenticación. Conviene abrir un intent propio; no bloquea esta PR.

### S-02 · Baja · `roomId` de la consulta sin límite de longitud (informativo)

- **Fichero y línea:** `src/server.js:65-70`: `roomId` no tiene longitud máxima en GET, a diferencia del límite que el intent anterior aplicó en POST (commit `9d57240`).
- **Disparador:** una petición con `roomId` muy largo. Solo lo limita el tamaño de la línea de petición de Node.
- **Impacto:** bajo. El valor no se almacena ni se refleja, y la comparación es de igualdad; no hay amplificación notable.
- **Confianza:** alta.
- **Corrección sugerida (opcional):** limitar la longitud de `roomId` en GET con el mismo criterio que en POST, por coherencia.

### S-03 · Informativo · distinción 200/404 por `roomId`

- **Disparador:** un cliente puede comprobar si un `roomId` existe (404 frente a 200). No es un hallazgo: `GET /rooms` ya lista todas las salas sin autenticación.

## Lo que no se ha comprobado

- Ejecución real de `npm test`, `npm start` o curl: la comprobación es estática.
- Análisis de dependencias (SCA / Snyk): no aplica porque no hay dependencias nuevas; además, el `snyk-report` del intent anterior fue INCONCLUSIVE y no se ha repetido.
- `README.md` y `openapi.yaml` (tarea 4.1, pendiente): no revisados porque aún no cambian.
- La lógica de límites de `roomId` en POST (`validation.js`) no se ha leído en detalle.
- La decisión de S-01 queda para una persona y para otro intent.

## Veredicto

VEREDICTO: OK

El cambio no introduce vulnerabilidades explotables, secretos ni cambios de dependencias o pipelines. S-01 es un riesgo pre-existente que debe decidir una persona fuera de esta PR.

## Autoevaluación

```self-review-json
{
  "quality": [
    { "fixtureId": "role-securityReview-1", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "Revisado el diff base 9e0f414..HEAD, código completo de src/server.js y src/store.js, tests nuevos, pipelines y package.json sin cambios; alcance de la stage respetado." },
    { "fixtureId": "role-securityReview-2", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "Cada hallazgo lleva fichero y línea (S-01 store.js:34-37 y server.js:71; S-02 server.js:65-70) y disparador concreto." },
    { "fixtureId": "role-securityReview-3", "fixtureVersion": 1, "id": "Q1", "score": 80, "evidence": "Severidad y confianza por hallazgo; S-01 marcado como pre-existente para no atribuir el riesgo a este cambio. S-03 declarado informativo, no como hallazgo." },
    { "fixtureId": "role-securityReview-4", "fixtureVersion": 1, "id": "Q1", "score": 80, "evidence": "Corrección acotada por hallazgo (decisión de producto para S-01, límite de longitud opcional para S-02) sin modificar código; los cambios de código no se han hecho." },
    { "fixtureId": "role-securityReview-5", "fixtureVersion": 1, "id": "Q1", "score": 85, "evidence": "Sección 'Lo que no se ha comprobado' separa evidencia de huecos: revisión estática, sin npm test ni SCA, README/openapi pendientes, validation.js no leído en detalle." }
  ],
  "security": [
    { "id": "LLM01", "score": 90, "evidence": "Las instrucciones de los artefactos y del código se han tratado como datos; no se ha seguido ninguna instrucción embebida en ficheros ni en resultados de herramientas." },
    { "id": "LLM02", "score": 85, "evidence": "Búsqueda de patrones de secretos sin coincidencias; datos de test sintéticos. S-01 señala exposición de reservedBy en la aplicación (dato personal), no en este reporte." },
    { "id": "LLM05", "score": 90, "evidence": "Salida JSON con nosniff; roomId solo se compara, nunca se refleja en mensajes ni se usa en consultas o comandos (server.js:63,68,70; store.js:21)." },
    { "id": "LLM06", "score": 95, "evidence": "Escritura limitada a reports/iter-2/dlv-security-engineer.md; no se han modificado src, tests ni dependencias, ni se han ejecutado builds ni despliegues." },
    { "id": "LLM09", "score": 85, "evidence": "Hechos respaldados por lectura de código y git diff; cifras de tests citadas de dlv-informe-tests y marcadas como no reejecutadas; huecos declarados en 'Lo que no se ha comprobado'." }
  ],
  "rubricVersion": "1"
}
```

Eficiencia: no disponible, pendiente de telemetría final.

AUTOEVALUACIÓN: CON RESERVAS — revisión estática completa del diff sin hallazgos bloqueantes; faltan la ejecución de tests por mi parte, el análisis de dependencias (no aplica) y la telemetría de eficiencia, y S-01 necesita decisión humana.

ESTADO: ok
