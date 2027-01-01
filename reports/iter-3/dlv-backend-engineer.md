# Backend: GET /rooms/:id (iter-3)

Slug: add-get-room-by-id
Iteración: iter-3

## Skills ejecutadas

- aidlc--self-review: autoevaluación contra entregables, tareas, calidad y reglas (ver al final).

## Consultas previas

- Brain (`search_space` con `src/server.js`): el código de la ruta ya está en `src/server.js` y `src/store.js` (`findRoom` devuelve copia) del cambio `add-get-room-by-id`. Antecedentes: `openspec/changes/add-room-reservations/proposal.md` (rutas base y CORS de `src/server.js`) y `reports/iter-2/dlv-reviewer.md` (diff previo de `src/server.js` +9/-2).
- `search_sources` con «errores» (y variantes «error», «Formato de los errores»): sin resultados. No hay sección aprobada que citar. No se ha podido verificar la referencia «Prácticas de Salas (prueba #71) v1 @ccd4005 §1.1.1» de RF-02; queda sin corregir y pendiente de revisión.

## Cambios en esta iteración

- `README.md`: añadida la fila `GET /rooms/:id` a la tabla de rutas (200 con la sala; 404 con `code: SALA_NO_ENCONTRADA`). Diff: 1 línea insertada (`git diff --stat`).
- `openspec/changes/add-get-room-by-id/tasks.md`: tarea 3.1 marcada `[x]`.
- `openspec/changes/add-get-room-by-id/specs/room-reservations/spec.md`: AC-06 aclarado: el código de producción solo en `src/server.js` y `src/store.js`; los tests nuevos en `test/server.test.js` (RNF-02) y la documentación en `README.md` (RNF-03).

## Verificación

Salida de `npm test` (resumen):

```
ℹ tests 32
ℹ pass 32
ℹ fail 0
ℹ server.js | 98.03 line % | store.js 100.00 | validation.js 100.00 | all files 98.76
```

Casos de sala por id en verde: 200 y comparación con el listado (AC-01, AC-02); 404 con `code` (AC-03); id vacío y mal codificado sin 500 (AC-04, AC-05); errores sin `code` (AC-06 en el test).

## Limitaciones

- Inconsistencia de etiquetas: el test «errors without a code keep their body» lleva la etiqueta AC-06, pero en la spec AC-06 es «Ficheros y dependencias tocados» y ese caso es el de RF-02/2.4. No se ha renombrado el test en esta iteración.
- La revisión manual de `README.md` (3.1) la hace una persona en la gate.
- No se ha comprobado con `openspec validate` (comando no disponible en este entorno).
- Sub-issue #50 (tarea 3.1): cierre por el motor a partir del bloque `tareas`.
