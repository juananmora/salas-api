# salas-api

API de reserva de salas de reuniones. Datos en memoria, sin login ni base de datos. Contrato en `openapi.yaml`.

| Route | Answer |
| --- | --- |
| `GET /rooms` | all the rooms |
| `GET /rooms/:id` | that room (200); 404 with `code: SALA_NO_ENCONTRADA` if it does not exist |
| `GET /reservations?date=YYYY-MM-DD[&roomId=ID]` | that day's reservations, all rooms or those of `roomId` (400 if the date is missing or invalid, or `roomId` is empty; 404 if the room does not exist) |
| `POST /reservations` | create one: `{ roomId, date, startTime, endTime, reservedBy }` (201; 400, 404, 409 or 503; `roomId` up to 64 characters, `reservedBy` up to 100, 1000 reservations at most) |
| `DELETE /reservations/{id}` | cancel one (204; 404) |
| `GET /health`, `GET /version` | status and running version |

Errors answer `{ "error": "mensaje" }`. CORS is open (`Access-Control-Allow-Origin: *`).

```bash
npm test
npm start
```
