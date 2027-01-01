import { createServer } from 'node:http';
import { createStore } from './store.js';
import { isValidDate, parseReservation } from './validation.js';

const cors = { 'Access-Control-Allow-Origin': '*' };

// Límite del cuerpo de las peticiones (AC-18): por encima, se descarta sin acumularlo en memoria.
const MAX_BODY_BYTES = 10 * 1024;

const send = (res, status, body) => {
  res.writeHead(status, {
    ...cors,
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(JSON.stringify(body));
};

// code solo se añade cuando se pasa: los errores existentes conservan su cuerpo.
const sendError = (res, status, error, code) =>
  send(res, status, code === undefined ? { error } : { error, code });

const sendRoomNotFound = (res) =>
  sendError(res, 404, 'La sala indicada no existe.', 'SALA_NO_ENCONTRADA');

const sendPreflight = (res) => {
  res.writeHead(204, {
    ...cors,
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end();
};

const readJson = (req) =>
  new Promise((resolve) => {
    let raw = '';
    let size = 0;
    let tooLarge = false;
    req.setEncoding('utf8');
    req.on('data', (chunk) => {
      if (tooLarge) return;
      size += Buffer.byteLength(chunk);
      if (size > MAX_BODY_BYTES) {
        tooLarge = true;
        raw = '';
        return;
      }
      raw += chunk;
    });
    req.on('end', () => {
      if (tooLarge) {
        resolve({ error: 'El cuerpo supera el tamaño máximo de 10 KB.' });
        return;
      }
      try {
        resolve({ value: JSON.parse(raw) });
      } catch {
        resolve({ error: 'El cuerpo debe ser JSON válido.' });
      }
    });
  });

// Orden de validación: 400 por fecha, 400 por roomId vacío y 404 por sala inexistente. roomId es opcional.
const listReservations = (req, res, url, store) => {
  const date = url.searchParams.get('date');
  if (!isValidDate(date)) {
    return sendError(res, 400, 'Falta la fecha o no es válida: usa el formato YYYY-MM-DD y una fecha real.');
  }
  const roomId = url.searchParams.get('roomId');
  if (roomId === null) return send(res, 200, store.listReservationsByDate(date));
  if (roomId.trim() === '') {
    return sendError(res, 400, 'roomId no puede estar vacío: omítelo o indica el identificador de una sala.');
  }
  if (!store.findRoom(roomId)) return sendError(res, 404, 'La sala indicada no existe.');
  return send(res, 200, store.listReservationsByDate(date, roomId));
};

// Orden de validación: 400 (datos), después 404 (sala) y por último 409 (solape). Nada se guarda si falla.
const createReservation = async (req, res, url, store) => {
  const body = await readJson(req);
  if (body.error) return sendError(res, 400, body.error);
  const parsed = parseReservation(body.value);
  if (parsed.error) return sendError(res, 400, parsed.error);
  if (!store.findRoom(parsed.value.roomId)) return sendError(res, 404, 'La sala indicada no existe.');
  if (store.hasOverlap(parsed.value)) {
    return sendError(res, 409, 'La sala ya está reservada en ese horario.');
  }
  if (store.isFull()) return sendError(res, 503, 'No se admiten más reservas por ahora.');
  return send(res, 201, store.addReservation(parsed.value));
};

// Un id mal codificado (p. ej. %E0%A4%A) no es un error del servidor: es una sala que no existe.
const getRoom = (req, res, roomId, store) => {
  let id;
  try {
    id = decodeURIComponent(roomId);
  } catch {
    return sendRoomNotFound(res);
  }
  const room = store.findRoom(id);
  if (!room) return sendRoomNotFound(res);
  return send(res, 200, room);
};

const removeReservation = (req, res, id, store) => {
  if (!store.removeReservation(id)) return sendError(res, 404, 'No existe ninguna reserva con ese id.');
  res.writeHead(204, cors);
  res.end();
};

const routeFor = (pathname, { version, environment, store }) => {
  const roomId = /^\/rooms\/([^/]*)$/.exec(pathname)?.[1];
  if (roomId !== undefined) {
    return { GET: (req, res) => getRoom(req, res, roomId, store) };
  }
  const reservationId = /^\/reservations\/([^/]+)$/.exec(pathname)?.[1];
  if (reservationId !== undefined) {
    return { DELETE: (req, res) => removeReservation(req, res, reservationId, store) };
  }
  switch (pathname) {
    case '/health':
      return { GET: (req, res) => send(res, 200, { status: 'ok' }) };
    case '/version':
      return { GET: (req, res) => send(res, 200, { version, environment }) };
    case '/rooms':
      return { GET: (req, res) => send(res, 200, store.listRooms()) };
    case '/reservations':
      return {
        GET: (req, res, url) => listReservations(req, res, url, store),
        POST: (req, res, url) => createReservation(req, res, url, store),
      };
    default:
      return null;
  }
};

export const createApp = ({ version = '0.0.0', environment = 'local', store = createStore() } = {}) =>
  createServer(async (req, res) => {
    try {
      if (req.method === 'OPTIONS') return sendPreflight(res);
      const url = new URL(req.url, 'http://localhost');
      const handlers = routeFor(url.pathname, { version, environment, store });
      if (!handlers) return sendError(res, 404, 'Ruta no encontrada.');
      const handler = handlers[req.method];
      if (!handler) return sendError(res, 405, 'Método no permitido en esta ruta.');
      return await handler(req, res, url);
    } catch (error) {
      console.error(error);
      if (!res.headersSent) sendError(res, 500, 'Error interno del servidor.');
    }
  });
