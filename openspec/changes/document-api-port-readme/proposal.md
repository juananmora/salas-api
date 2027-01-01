# Proposal: Documentar en el README el puerto de la API

Slug: document-api-port-readme

## Why

El README no dice en qué puerto escucha la API, y quien la arranca en local o en un contenedor tiene que leer `src/main.js` y `Dockerfile` para saberlo. El puerto depende del entorno: `npm start` escucha en 3000 y la imagen fija `PORT=8080`. La solicitud original ([[adlc-solicitud]]) daba 8080 como valor único para todos los entornos, pero el código no lo confirma para el arranque local. Se documenta el comportamiento real, no la lección pendiente `comprobar-el-puerto`. Se hace ahora porque es un cambio pequeño de documentación que evita errores al probar la API.

## What Changes

- RF-01: El README indica que la API escucha en el puerto de la variable `PORT`, con 3000 por defecto al ejecutar `npm start`, y que la imagen de contenedor usa `PORT=8080`. También indica cómo lo mapea `compose.yaml` (host 3000 a contenedor 8080) y que el servicio de Kubernetes expone el puerto 8080.
- RNF-01: Cambio solo de documentación: no cambia código, configuración, imagen, `compose.yaml`, `deploy/` ni pipelines. Cada dato del README se contrasta con `src/main.js`, `Dockerfile`, `compose.yaml` y `deploy/kubernetes.yaml`.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

Ninguna. No cambia ningún comportamiento; `.openspec.yaml` declara `skip_specs: true`.

## Impact

- Código: ninguno.
- APIs, datos y dependencias: ninguno.
- Documentación: `README.md`, sección nueva o ampliada sobre el puerto.
- Sistemas y usuarios afectados: quien lee el README (desarrollo local, contenedores y despliegue). Sin impacto en los pipelines.
- Pendiente: la lección `comprobar-el-puerto` (8080 en todos los entornos) sigue en `pending_approval` y es inexacta para `npm start`; conviene corregirla antes de publicarla.

```yaml
requirements:
  - id: RF-01
    title: 'README documenta el puerto de la API'
    category: functional
    priority: must-have
    description: 'El README indica el puerto de escucha según el entorno: PORT, 3000 en npm start y 8080 en la imagen, con su mapeo en compose y Kubernetes.'
    acceptance_criteria:
      - 'El README nombra la variable PORT y el valor por defecto 3000 para npm start'
      - 'El README indica que la imagen usa PORT=8080 y que compose.yaml mapea 3000 del host al 8080 del contenedor'
      - 'El README indica que el servicio de Kubernetes expone el puerto 8080'
  - id: RNF-01
    title: 'Cambio solo de documentación'
    category: constraint
    priority: must-have
    description: 'El cambio no modifica código, configuración, imagen, despliegue ni pipelines, y cada dato del README coincide con el código.'
    acceptance_criteria:
      - 'Solo cambia README.md y los ficheros de openspec/changes/document-api-port-readme'
      - 'Cada valor de puerto del README coincide con src/main.js, Dockerfile, compose.yaml y deploy/kubernetes.yaml'
```
