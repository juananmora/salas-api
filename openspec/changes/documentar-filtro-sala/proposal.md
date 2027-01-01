# Proposal: Documentar el filtro de reservas por sala

Slug: documentar-filtro-sala

## Why

El filtro `GET /reservations?date=YYYY-MM-DD&roomId=ID` ya existe (capability `room-reservations`, RF-07 a RF-11), pero el README y `openapi.yaml` no describen completo su comportamiento: no explican que `roomId` vacío responde 400, ni el orden de validación, ni dan un ejemplo de uso. Según [[adlc-solicitud]] el cambio es solo documental y se hace ahora para que el contrato público coincida con la API real.

## Decisiones citadas

`search_decisions` («filtro por sala») devolvió 0 decisiones aprobadas: no hay ninguna decisión que citar con intent ni fecha de origen. Como contexto no aprobado, el space contiene el intent «Filtrar reservas por sala» (f68ed044) con el artefacto `dlv-decision-pr` de la PR #28, que recomendaba «NO MERGEAR» por el bloqueante B-01 (documentación de `roomId` y del 404). La PR consta como mergeada en `main` (merge `8a23cd6`); esto no se ha verificado a fondo.

## What Changes

- **RF-01** El README MUST documentar el filtro opcional `roomId` de `GET /reservations`, con un ejemplo de uso con `curl` y el resultado esperado (solo reservas de esa sala y ese día, o `[]` si no hay ninguna).
- **RF-02** El README MUST documentar los errores del filtro y su orden: 400 por fecha ausente o inválida, 400 por `roomId` vacío o con solo espacios, y 404 si la sala no existe.
- **RF-03** `openapi.yaml` MUST describir el parámetro `roomId` (vacío da 400; sala inexistente da 404) y las respuestas 400 y 404 de `GET /reservations` con su motivo, en lugar de la referencia genérica sin descripción.
- **RNF-01** El cambio MUST ser solo documental: no modifica `src/`, `package.json` ni los tests, y no cambia el comportamiento de la API.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

Ninguna. El comportamiento de `room-reservations` no cambia; el cambio es solo de documentación (`skip_specs: true`).

## Impact

- Ficheros: `README.md` y `openapi.yaml`.
- Código, dependencias y tests: sin cambios.
- Usuarios: integradores que consumen la API de reservas.
- Referencia de comportamiento: `src/server.js` y `src/store.js` tras la PR #28.

## Requirements

```yaml
requirements:
  - id: RF-01
    title: 'README documenta el filtro por sala'
    category: functional
    priority: must-have
    description: 'El README explica el parámetro opcional roomId de GET /reservations con un ejemplo curl.'
    acceptance_criteria:
      - 'Given el README, When se lee la fila de GET /reservations, Then se indica que roomId filtra solo las reservas de esa sala'
      - 'Given el README, When se busca un ejemplo, Then existe un comando curl con date y roomId'
      - 'Given una sala sin reservas ese día, When se consulta, Then el README indica que la respuesta es []'
  - id: RF-02
    title: 'README documenta los errores del filtro y su orden'
    category: functional
    priority: must-have
    description: 'El README indica 400 por fecha, 400 por roomId vacío y 404 por sala inexistente, en ese orden.'
    acceptance_criteria:
      - 'Given el README, When se lee el filtro, Then figura 400 si date falta o no es válida'
      - 'Given el README, When se lee el filtro, Then figura 400 si roomId está vacío o solo tiene espacios'
      - 'Given el README, When se lee el filtro, Then figura 404 si la sala no existe'
      - 'Given una fecha inválida y una sala inexistente, When se consulta, Then el README indica que responde 400 y no 404'
  - id: RF-03
    title: 'openapi.yaml describe roomId y sus errores'
    category: functional
    priority: must-have
    description: 'El contrato OpenAPI de GET /reservations describe roomId y las respuestas 400 y 404 con su motivo.'
    acceptance_criteria:
      - 'Given openapi.yaml, When se lee el parámetro roomId, Then indica que vacío responde 400 y que la sala inexistente responde 404'
      - 'Given openapi.yaml, When se lee GET /reservations, Then las respuestas 400 y 404 tienen descripción propia y coinciden con el README'
  - id: RNF-01
    title: 'Cambio solo documental'
    category: constraint
    priority: must-have
    description: 'El cambio no toca código, dependencias ni tests y no altera el comportamiento de la API.'
    acceptance_criteria:
      - 'Given el cambio, When se revisa git diff --stat, Then no aparecen cambios en src/, test/ ni package.json'
      - 'Given el cambio, When se ejecuta npm test, Then la suite sigue pasando sin cambios'
```
