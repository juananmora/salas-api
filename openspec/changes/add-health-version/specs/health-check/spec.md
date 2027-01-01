# Spec Delta

## MODIFIED Requirements

### Requirement: GET /health answers ok

The API SHALL answer `GET /health` with status 200 and the body `{"status":"ok","version":"<version>"}`, where `<version>` is the value of `APP_VERSION` or, when it is not defined, the default version of `GET /version` (`0.0.0`). This requirement covers RF-01 of the proposal.

#### Scenario: The service is up

- **WHEN** a client asks `GET /health`
- **THEN** it answers 200 with `{"status":"ok","version":"<version>"}`
- Validación: `test/server.test.js`, test «health and version».

#### Scenario: AC-01 The service is up and reports its version

- **WHEN** a client asks `GET /health` and `APP_VERSION` is `1.2.3`
- **THEN** it answers 200 with `{"status":"ok","version":"1.2.3"}`
- Validación: `test/server.test.js`, test «health version uses APP_VERSION» (nuevo).

#### Scenario: AC-02 The version falls back to the default

- **WHEN** a client asks `GET /health` and `APP_VERSION` is not defined
- **THEN** it answers 200 with `version` equal to `0.0.0`
- Validación: `test/server.test.js`, test nuevo «health version falls back to the default».

## ADDED Requirements

### Requirement: RF-02 Health version matches the version endpoint

The API SHALL report in `GET /health` the same `version` as `GET /version`, SHALL NOT include `environment` or any secret or server path in the body of `GET /health`, and SHALL keep answering `DELETE /health` with 405 and a JSON error body.

#### Scenario: AC-03 The health version equals the version endpoint

- **WHEN** a client asks `GET /health` and then `GET /version` on the same instance
- **THEN** the `version` field of both responses is identical
- Validación: `test/server.test.js`, test «health and version».

#### Scenario: AC-04 The health body has no environment

- **WHEN** a client asks `GET /health`
- **THEN** the body does not contain the field `environment`
- Validación: `test/server.test.js`, test «health and version» (`deepEqual` sobre el cuerpo completo).

#### Scenario: AC-05 DELETE on health is refused with a JSON error

- **WHEN** a client sends `DELETE /health`
- **THEN** it answers 405 with a JSON body `{"error": "..."}`
- Validación: `test/server.test.js`, test «health DELETE is refused with a JSON error» (nuevo).

#### Scenario: AC-08 The health response exposes no secrets or server paths

- **WHEN** a client asks `GET /health`
- **THEN** the body contains only the fields `status` and `version`, with no secret values (tokens, keys, passwords, connection strings) and no server file-system paths
- Validación: `test/server.test.js`, test «health and version» (`deepEqual` sobre el cuerpo completo cubre la ausencia de secretos y rutas).

### Requirement: RNF-01 Minimal change with tests

The change SHALL NOT add any dependency to `package.json`, and `npm test` SHALL pass with at least 80 % line coverage.

#### Scenario: AC-06 No dependency is added

- **WHEN** the change is reviewed
- **THEN** the `dependencies` and `devDependencies` of `package.json` are unchanged
- Validación: revisión del diff de `package.json` en la PR.

#### Scenario: AC-07 The suite passes with line coverage of at least 80 %

- **WHEN** the unit tests run
- **THEN** `npm test` passes and the line coverage reported in `reports/lcov.info` is 80 % or more
- Validación: `npm test`.

SALAMANDRA
