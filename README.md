# salas-api

API de reserva de salas de reuniones. Datos en memoria, sin login ni base de datos. Contrato en `openapi.yaml`.

| Route | Answer |
| --- | --- |
| `GET /rooms` | all the rooms |
| `GET /reservations?date=YYYY-MM-DD` | that day's reservations, all rooms (400 if the date is missing or invalid) |
| `POST /reservations` | create one: `{ roomId, date, startTime, endTime, reservedBy }` (201; 400, 404, 409 or 503; `roomId` up to 64 characters, `reservedBy` up to 100, 1000 reservations at most) |
| `DELETE /reservations/{id}` | cancel one (204; 404) |
| `GET /health`, `GET /version` | status and running version |

Errors answer `{ "error": "mensaje" }`. CORS is open (`Access-Control-Allow-Origin: *`).

```bash
npm test
npm start
```
