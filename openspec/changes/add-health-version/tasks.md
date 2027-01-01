# Tasks: Añadir la versión a GET /health

Slug: add-health-version
Iteración: iter-3

## 1. Código de GET /health

- [ ] 1.1 Responder `GET /health` con `{ status: 'ok', version }`, usando la `version` que ya recibe `createApp` y sin añadir `environment` ni otros campos (RF-01, RF-02, AC-01, AC-02, AC-04, AC-08)
  - Verificación: inspección de `src/server.js` (ruta `/health`) y tests 2.1 a 2.3 en verde
- [ ] 1.2 Mantener `DELETE /health` en 405 con cuerpo JSON `{ error }` sin tocar la ruta (RF-02, AC-05)
  - Verificación: test 2.4 en verde

## 2. Tests

- [ ] 2.1 Actualizar el test «health and version» a `{ status: 'ok', version: 'v1.0.0' }` y comprobar que `version` coincide con `GET /version` en la misma instancia (RF-02, AC-03, AC-04, AC-08)
  - Verificación: `npm test` pasa con esa aserción `deepEqual` sobre el cuerpo completo
- [ ] 2.2 Añadir el test «health version uses APP_VERSION» con `createApp({ version: '1.2.3' })` que espera `{ status: 'ok', version: '1.2.3' }` (RF-01, AC-01)
  - Verificación: `npm test` pasa; el test falla si se vuelve a devolver `{ status: 'ok' }`
- [ ] 2.3 Añadir el test «health version falls back to the default» con `createApp()` sin versión que espera `version: '0.0.0'` (RF-01, AC-02)
  - Verificación: `npm test` pasa
- [ ] 2.4 Añadir el test «health DELETE is refused with a JSON error» que espera 405 y un cuerpo con `error` de tipo string (RF-02, AC-05)
  - Verificación: `npm test` pasa

## 3. Documentación

- [ ] 3.1 Documentar en `openapi.yaml` el 200 de `/health` con `status` y `version` (RF-01, RF-02)
  - Verificación: inspección de `openapi.yaml`; el bloque de `/health` coincide con el cuerpo real de la respuesta

## 4. Verificación de integración

- [ ] 4.1 Ejecutar `npm test` y comprobar los tests nuevos y la cobertura de línea (RNF-01, AC-07)
  - Verificación: salida de `npm test` con todos los tests en verde y cobertura de línea ≥ 80 % en `reports/lcov.info`
- [ ] 4.2 Comprobar que `package.json` no cambia sus dependencias (RNF-01, AC-06)
  - Verificación: `git diff -- package.json` sin cambios en `dependencies` ni `devDependencies`
- [ ] 4.3 Arrancar el servicio con `APP_VERSION=1.2.3` y consultar `GET /health` y `GET /version` (RF-01, RF-02, AC-01, AC-03)
  - Verificación: `curl` devuelve `{"status":"ok","version":"1.2.3"}` y `{"version":"1.2.3","environment":"..."}`
- [ ] 4.4 Validar el cambio con OpenSpec (RF-01, RF-02, RNF-01)
  - Verificación: `openspec validate add-health-version --strict` sin errores

## Workflow follow-up

- Archivar el cambio en `openspec/specs/` antes de la pull request.
- Crear la pull request de `add-health-version` con la issue #29 como trazabilidad.

SALAMANDRA
