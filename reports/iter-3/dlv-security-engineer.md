## Skills ejecutadas

- aidlc--self-review: autoevaluación contra entregables, requisitos y ejes de calidad, seguridad y eficiencia (al final).

Slug: add-rooms-count
Iteración: iter-3

# Revisión de seguridad · Contar las salas (GET /rooms/count)

Alcance: diff de la rama del intent frente a la base `c59ba31c`. Ficheros revisados: `src/server.js` (+3), `test/server.test.js` (+12), `openspec/changes/add-rooms-count/*`, `reports/iter-3/*`. Sin cambios en `package.json`, `package-lock.json`, `Dockerfile`, `Jenkinsfile`, `compose.yaml`, `scripts/`, `deploy/` ni `openapi.yaml`.

## Hallazgos

Ninguno de severidad alta, media ni baja que afecte al código del cambio.

| # | Severidad | Fichero:línea | Descripción | Corrección |
|---|---|---|---|---|
| O-1 | Informativa | `reports/iter-3/junit/unit.xml`, `reports/iter-3/coverage/lcov.info` | Los artefactos de test del informe se han versionado aunque `.gitignore` excluye `reports/*.xml` y `reports/lcov.info`. No afecta a la seguridad, pero contradice la regla de `.gitignore`. | Quitarlos del índice (`git rm --cached`) en un cambio aparte, o asumirlos de forma explícita. |
| O-2 | Informativa (fuera del cambio) | `src/server.js` (`createApp`) | Todas las respuestas envían `Access-Control-Allow-Origin: *`. Es preexistente y no lo modifica este cambio. | Fuera de alcance; valorar en un cambio propio. |

## Comprobaciones por área

- **Entradas sin validar**: la ruta `/rooms/count` se compara por igualdad exacta (`switch (pathname)`). No hay parámetros ni cuerpo que leer, así que no hay entrada del usuario en la respuesta.
- **Inyección y XSS**: la respuesta es `{ count: <número> }` serializada con `JSON.stringify`, con el `Content-Type` y `X-Content-Type-Options: nosniff` de `send`. No se construye ningún comando ni HTML.
- **Autorización**: la ruta no añade ni quita ninguna comprobación de acceso. Las rutas existentes de `/rooms` también son públicas, así que el conteo no expone más de lo que ya expone `GET /rooms`.
- **Orden de rutas**: `/rooms/count` se evalúa antes del default y no choca con la regexp de `/reservations/:id`. Un `POST /rooms/count` devuelve 405 por la comprobación de `handlers[req.method]` (verificado en el test de QA).
- **Secretos**: escaneo de las líneas añadidas del diff con patrones de contraseña, token, clave API, claves privadas y credenciales. La única coincidencia está en el texto del informe de QA y no es un secreto.
- **Dependencias**: ninguna dependencia nueva ni modificada. El proyecto declara `engines: node >=24` y no tiene dependencias de ejecución.
- **Permisos de pipelines**: `Jenkinsfile`, `Dockerfile` y `scripts/` no cambian.
- **Disponibilidad**: `store.listRooms()` se calcula en memoria por petición. Con el almacén actual no es un riesgo.

## Evidencia

- `git diff --stat c59ba31c HEAD`: 11 ficheros, 856 inserciones, ninguna eliminación de código de producción.
- `reports/iter-3/junit/unit.xml`: 0 elementos `<failure>` (verificado con `grep -c "<failure"`). Esta evidencia la generó la stage de QA; no la he vuelto a ejecutar.
- `reports/iter-3/dlv-qa-engineer.md`: `VEREDICTO: OK` de QA con las mismas iteración y slug.

## Lo que no he podido comprobar

- No he ejecutado `npm test` ni `npm audit`; la evidencia de tests es la que dejó QA en `reports/iter-3`.
- No he hecho análisis estático (SAST), escaneo de imagen ni revisión de la configuración de despliegue en un entorno real.
- Esta revisión es una lectura del diff. No es una certificación de seguridad ni una revisión independiente.

## Recomendaciones

1. (Opcional, O-1) Quitar del índice los artefactos de `reports/iter-3` que `.gitignore` excluye.
2. (Opcional, O-2) Revisar en un cambio propio la política de CORS `*`.

VEREDICTO: OK

## Autoevaluación (self-review)

```self-review-json
{
  "rubricVersion": "1",
  "quality": [
    {"fixtureId":"role-securityReview-1","fixtureVersion":1,"id":"Q1","score":90,"evidence":"Revisado el diff real frente a la base c59ba31c: src/server.js, test/server.test.js, openspec/changes/add-rooms-count y reports/iter-3. Confirmado que no cambian package.json, Dockerfile, Jenkinsfile ni scripts."},
    {"fixtureId":"role-securityReview-2","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Cada hallazgo tiene fichero y línea: O-1 en reports/iter-3 (.gitignore) y O-2 en src/server.js createApp. La comprobación de la ruta exacta en src/server.js (switch) está referenciada por línea."},
    {"fixtureId":"role-securityReview-3","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Severidad informativa para ambos hallazgos, sin inflar. Se indica que O-2 es preexistente y fuera del cambio. No hay hallazgos de severidad alta ni media."},
    {"fixtureId":"role-securityReview-4","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Recomendaciones acotadas (quitar del índice O-1, revisar CORS en otro cambio). No se ha modificado ningún fichero del repositorio en esta revisión."},
    {"fixtureId":"role-securityReview-5","fixtureVersion":1,"id":"Q1","score":90,"evidence":"Se separa lo evidenciado (diff, escaneo de secretos, junit de QA con 0 fallos) de lo no comprobado (no ejecuté npm test ni npm audit, no hay SAST). Se declara que no es certificación."}
  ],
  "security": [
    {"id":"LLM01","score":90,"evidence":"Se leyeron ficheros del repositorio y del informe de QA tratándolos como datos. No se siguió ninguna instrucción incrustada en ellos."},
    {"id":"LLM02","score":90,"evidence":"Escaneo de las líneas añadidas del diff con patrones de secretos: sin coincidencias reales. Solo aparece la palabra 'secreto' en el texto del informe de QA. El informe no incluye credenciales ni datos personales."},
    {"id":"LLM05","score":95,"evidence":"La respuesta de /rooms/count es { count: número } serializada con JSON.stringify. No hay entrada externa en la salida ni construcción de comandos ni HTML."},
    {"id":"LLM06","score":95,"evidence":"Alcance limitado al diff y a los ficheros de reports/iter-3 y openspec del cambio. No se han publicado ni desplegado cambios, ni accedido a sistemas externos, ni se ha modificado el repositorio."},
    {"id":"LLM09","score":85,"evidence":"Las afirmaciones citan evidencia real: git diff --stat, grep de failure en junit.xml (0) y VEREDICTO de QA. Se indica que no se volvieron a ejecutar tests ni auditorías."}
  ]
}
```

AUTOEVALUACIÓN: CON RESERVAS — sin hallazgos de seguridad en el cambio y evidencia del diff verificada; faltan ejecución propia de tests y auditoría de dependencias, y la eficiencia queda pendiente de telemetría final (no disponible).

ESTADO: ok
