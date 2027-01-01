# Spec Delta

## ADDED Requirements

### Requirement: RF-01 Consultar una sala por su id

La API MUST responder `GET /rooms/:id` con status 200 y el objeto de la sala cuyo `id` coincide, con los campos `id`, `name` y `capacity`, en el mismo formato que cada elemento de `GET /rooms`.

#### Scenario: AC-01 Sala existente

- **WHEN** un cliente pide `GET /rooms/room-1` y existe una sala con `id` `room-1`
- **THEN** recibe 200 con `{ id, name, capacity }` de esa sala
- Validación: `test/server.test.js` (caso 200 de sala por id) y `npm test`

#### Scenario: AC-02 Mismo formato que el listado

- **WHEN** un cliente compara `GET /rooms/room-2` con el elemento `room-2` de `GET /rooms`
- **THEN** ambos objetos tienen los mismos campos y valores
- Validación: `test/server.test.js` (caso comparación con `GET /rooms`) y `npm test`

### Requirement: RF-02 Sala inexistente responde 404 con código

Si ninguna sala tiene el `id` pedido, la API MUST responder 404 con `{ "error": "<mensaje en español>", "code": "SALA_NO_ENCONTRADA" }`. El `code` es el identificador estable de la práctica «Formato de los errores» (Prácticas de Salas (prueba #71) v1 @ccd4005 §1.1.1).

#### Scenario: AC-03 Id que no existe

- **WHEN** un cliente pide `GET /rooms/room-999` y no existe ninguna sala con ese `id`
- **THEN** recibe 404 con `error` en español y `code` igual a `SALA_NO_ENCONTRADA`
- Validación: `test/server.test.js` (caso 404 con code) y `npm test`

### Requirement: RF-03 Id vacío o mal codificado responde 404

La API MUST tratar un `id` vacío o que no se pueda decodificar como sala inexistente: responde 404 con el cuerpo de RF-02 y MUST NOT responder 500.

#### Scenario: AC-04 Id vacío

- **WHEN** un cliente pide `GET /rooms/` sin id
- **THEN** recibe 404 con `code` igual a `SALA_NO_ENCONTRADA`
- Validación: `test/server.test.js` (caso id vacío) y `npm test`

#### Scenario: AC-05 Id mal codificado

- **WHEN** un cliente pide `GET /rooms/%E0%A4%A`, secuencia de escape no válida
- **THEN** recibe 404 con `code` igual a `SALA_NO_ENCONTRADA` y no recibe 500
- Validación: `test/server.test.js` (caso id mal codificado) y `npm test`

### Requirement: RNF-01 Cambio acotado y sin dependencias

El cambio MUST limitar sus cambios de código a `src/server.js` y `src/store.js`, y MUST NOT añadir dependencias de runtime.

#### Scenario: AC-06 Ficheros y dependencias tocados

- **WHEN** se revisa el diff del cambio
- **THEN** el código de producción modificado está solo en `src/server.js` y `src/store.js`; los tests nuevos van en `test/server.test.js` (RNF-02) y la documentación en `README.md` (RNF-03); `package.json` no cambia en `dependencies`
- Validación: revisión de `git diff --stat` y de `package.json`

### Requirement: RNF-02 Tests y cobertura

Los casos nuevos MUST tener tests con `node:test` en `test/server.test.js`, y la cobertura de línea MUST ser de al menos 80 %.

#### Scenario: AC-07 Suite y cobertura

- **WHEN** se ejecuta `npm test`
- **THEN** todos los tests pasan y la cobertura de línea es de al menos 80 %
- Validación: `npm test` (salida con la cobertura de línea)

### Requirement: RNF-03 Ruta documentada en el README

`README.md` MUST incluir `GET /rooms/:id` en su tabla de rutas, con sus respuestas 200 y 404.

#### Scenario: AC-08 Tabla de rutas actualizada

- **WHEN** se lee la tabla de rutas de `README.md`
- **THEN** aparece `GET /rooms/:id` con la respuesta 200 y la respuesta 404
- Validación: revisión manual de `README.md`
