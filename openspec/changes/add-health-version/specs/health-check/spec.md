# Spec Delta: health-check

## RENAMED Requirements

- FROM: `### Requirement: GET /health answers ok`
- TO: `### Requirement: RF-01 GET /health devuelve la versión`

## MODIFIED Requirements

### Requirement: RF-01 GET /health devuelve la versión

La API SHALL responder a `GET /health` con status 200 y el cuerpo `{"status":"ok","version":"<version>"}`, donde `<version>` es el valor de `APP_VERSION` o, si no está definida, el valor por defecto de `GET /version` (`0.0.0`).

#### Scenario: The service is up

- **WHEN** a client asks `GET /health`
- **THEN** it answers 200 with `{"status":"ok","version":"<version>"}`
- Validación: `npm test`, test «health and version».

#### Scenario: AC-01 El servicio responde con su versión

- **WHEN** un cliente pide `GET /health` con `APP_VERSION` igual a `1.2.3`
- **THEN** responde 200 con `{"status":"ok","version":"1.2.3"}`
- Validación: `npm test`, test «health version uses APP_VERSION».

#### Scenario: AC-02 La versión usa el valor por defecto

- **WHEN** un cliente pide `GET /health` sin `APP_VERSION` definida
- **THEN** responde 200 con `version` igual a `0.0.0`
- Validación: `npm test`, test «health version falls back to the default».

## ADDED Requirements

### Requirement: RF-02 Coherencia de /health con /version

La API SHALL devolver en `GET /health` el mismo `version` que `GET /version`, SHALL NOT incluir el campo `environment` ni secretos o rutas del servidor en su cuerpo, y SHALL responder 405 con un cuerpo JSON de error a `DELETE /health`.

#### Scenario: AC-03 La versión de /health coincide con /version

- **WHEN** un cliente pide `GET /health` y después `GET /version` a la misma instancia
- **THEN** el campo `version` de ambas respuestas es idéntico
- Validación: `npm test`, test «health and version».

#### Scenario: AC-04 El cuerpo de /health no incluye environment

- **WHEN** un cliente pide `GET /health`
- **THEN** el cuerpo no contiene el campo `environment`
- Validación: `npm test`, test «health and version» (`deepEqual` sobre el cuerpo completo).

#### Scenario: AC-05 DELETE sobre /health se rechaza con error JSON

- **WHEN** un cliente envía `DELETE /health`
- **THEN** responde 405 con un cuerpo JSON `{"error": "..."}` con `error` de tipo cadena
- Validación: `npm test`, test «health DELETE is refused with a JSON error».

#### Scenario: AC-08 El cuerpo de /health solo expone status y version

- **WHEN** un cliente pide `GET /health`
- **THEN** el cuerpo contiene solo los campos `status` y `version`, sin secretos (tokens, claves, contraseñas, cadenas de conexión) ni rutas del sistema de ficheros del servidor
- Validación: `npm test`, test «health and version» (`deepEqual` sobre el cuerpo completo).

### Requirement: RNF-01 Cambio mínimo con tests

El cambio SHALL NOT añadir ninguna dependencia a `package.json`, y `npm test` SHALL pasar con una cobertura de línea de al menos 80 %.

#### Scenario: AC-06 No se añade ninguna dependencia

- **WHEN** se revisa el cambio
- **THEN** `dependencies` y `devDependencies` de `package.json` no cambian
- Validación: revisión del diff de `package.json` en la PR.

#### Scenario: AC-07 La suite pasa con cobertura de línea de al menos 80 %

- **WHEN** se ejecutan los tests unitarios
- **THEN** `npm test` pasa y la cobertura de línea de `reports/lcov.info` es 80 % o más
- Validación: `npm test`.

SALAMANDRA
