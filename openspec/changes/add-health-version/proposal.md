# Proposal: Añadir la versión a GET /health

Slug: add-health-version

## Why

`GET /health` dice si el servicio está en marcha, pero no qué versión está ejecutando. Quien consulta la salud del servicio necesita saber qué release responde sin tener que llamar también a `GET /version`. Es un cambio pequeño y aislado, y se hace ahora porque el intent lo pide como primer paso. Fuente: [[adlc-solicitud]].

## What Changes

- RF-01: `GET /health` responde 200 con `{ "status": "ok", "version": "<APP_VERSION>" }`. Si `APP_VERSION` no está definida, usa el mismo valor por defecto que `GET /version` (hoy `0.0.0`).
- RF-02: El campo `version` de `GET /health` coincide con el de `GET /version`, y `GET /health` no incluye `environment`. `DELETE /health` sigue respondiendo 405.
- RNF-01: El cambio no añade dependencias y llega con tests `node:test` que cubren RF-01 y RF-02, manteniendo la cobertura de línea en 80 % o más.
- Se actualiza `openapi.yaml` para documentar el campo `version` de `/health`.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `health-check`: el requisito «GET /health answers ok» pasa a incluir el campo `version` en el cuerpo de la respuesta. El delta de spec (`specs/health-check/spec.md`) se escribe en la stage de especificación.

## Impact

- Código: `src/server.js`, ruta `/health`, que reutiliza la variable `version` ya recibida por `createApp`.
- Tests: `test/server.test.js`, test `health and version`, que hoy asume `{ status: 'ok' }` y debe actualizarse.
- Documentación: `openapi.yaml`.
- API: aditivo. Los clientes que leen `status` no se ven afectados; los que comparan el cuerpo completo de `/health` verán el campo nuevo.
- Sin cambios en `/version`, `environment`, `compose.yaml`, `Dockerfile`, despliegue, dependencias ni datos.

## Requirements

```yaml
requirements:
  - id: RF-01
    title: 'GET /health devuelve la versión'
    category: functional
    priority: must-have
    description: 'GET /health responde 200 con status ok y version igual a APP_VERSION, o al valor por defecto de /version si no está definida.'
    acceptance_criteria:
      - 'Con APP_VERSION=1.2.3, GET /health responde 200 con { status: ok, version: 1.2.3 }'
      - 'Sin APP_VERSION, version coincide con el valor por defecto de GET /version (0.0.0)'
  - id: RF-02
    title: 'Coherencia con /version y sin environment'
    category: functional
    priority: must-have
    description: 'La version de /health es la misma que la de /version, /health no incluye environment y DELETE /health sigue respondiendo 405.'
    acceptance_criteria:
      - 'El campo version de GET /health es igual al de GET /version'
      - 'La respuesta de GET /health no contiene el campo environment'
      - 'DELETE /health responde 405 con cuerpo JSON de error'
  - id: RNF-01
    title: 'Cambio mínimo con tests'
    category: non-functional
    priority: must-have
    description: 'El cambio no añade dependencias y cubre RF-01 y RF-02 con tests node:test, con cobertura de línea de 80 % o más.'
    acceptance_criteria:
      - 'No se añade ninguna dependencia en package.json'
      - 'npm test pasa con cobertura de línea de 80 % o más'
```
