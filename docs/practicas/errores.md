# Errores de la API

## Formato de los errores

Toda respuesta de error lleva un cuerpo JSON con `error` (mensaje en español, para una persona) y `code` (un identificador estable en mayúsculas, por ejemplo `SALA_NO_ENCONTRADA`).

## Códigos de estado

Un recurso que no existe responde 404. Un dato de entrada no válido responde 400. Un conflicto de reserva responde 409.

## Trazabilidad (versión 2)

El cuerpo de error lleva además `traceId`, el identificador de la petición.
