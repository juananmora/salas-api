import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createApp } from '../src/server.js';
import { createStore } from '../src/store.js';

const app = createApp({ version: 'v1.0.0', environment: 'test' });
let base;
before(async () => {
  await new Promise((resolve) => app.listen(0, resolve));
  base = `http://localhost:${app.address().port}`;
});
after(() => app.close());

const request = async (path, init) => {
  const response = await fetch(`${base}${path}`, init);
  const text = await response.text();
  return { status: response.status, headers: response.headers, text, body: text ? JSON.parse(text) : null };
};

const get = (path) => request(path);
const post = (path, payload) =>
  request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

// Cada test usa su propia fecha para que el estado compartido de la app no interfiera entre tests.
const booking = (date, fields = {}) => ({
  roomId: 'room-1',
  date,
  startTime: '10:00',
  endTime: '11:00',
  reservedBy: 'Ana',
  ...fields,
});

test('health and version', async () => {
  assert.deepEqual((await get('/health')).body, { status: 'ok' });
  assert.deepEqual((await get('/version')).body, { version: 'v1.0.0', environment: 'test' });
});

test('GET /rooms lists the three sample rooms', async () => {
  const { status, body } = await get('/rooms');
  assert.equal(status, 200);
  assert.equal(body.length, 3);
  for (const room of body) {
    assert.equal(typeof room.id, 'string');
    assert.equal(typeof room.name, 'string');
    assert.equal(typeof room.capacity, 'number');
  }
});

test('GET /rooms/:id answers the room in the same shape as the list (AC-01, AC-02)', async () => {
  const { status, body } = await get('/rooms/room-1');
  assert.equal(status, 200);
  assert.deepEqual(body, { id: 'room-1', name: 'Sala Aurora', capacity: 4 });
  const listed = (await get('/rooms')).body.find((room) => room.id === 'room-2');
  assert.deepEqual((await get('/rooms/room-2')).body, listed);
});

test('GET /rooms/:id for an unknown room answers 404 with a Spanish error and code (AC-03)', async () => {
  const { status, body } = await get('/rooms/room-999');
  assert.equal(status, 404);
  assert.equal(body.error, 'La sala indicada no existe.');
  assert.equal(body.code, 'SALA_NO_ENCONTRADA');
});

test('GET /rooms/:id with an empty or malformed id answers 404 and never 500 (AC-04, AC-05)', async () => {
  for (const path of ['/rooms/', '/rooms/%E0%A4%A']) {
    const { status, body } = await get(path);
    assert.equal(status, 404, path);
    assert.equal(body.code, 'SALA_NO_ENCONTRADA', path);
  }
});

test('errors without a code keep their body: only room-not-found carries one (AC-06)', async () => {
  const { status, body } = await get('/reservations');
  assert.equal(status, 400);
  assert.deepEqual(Object.keys(body), ['error']);
});

test('findRoom returns a copy, so callers cannot change the store', () => {
  const store = createStore();
  store.findRoom('room-1').capacity = 99;
  assert.equal(store.findRoom('room-1').capacity, 4);
});

test('a valid reservation is created and shows on its day', async () => {
  const date = '2027-03-01';
  const created = await post('/reservations', booking(date, { id: 'client-chosen' }));
  assert.equal(created.status, 201);
  assert.notEqual(created.body.id, 'client-chosen');
  assert.equal(typeof created.body.id, 'string');
  assert.deepEqual(
    { roomId: created.body.roomId, date: created.body.date, startTime: created.body.startTime, endTime: created.body.endTime, reservedBy: created.body.reservedBy },
    { roomId: 'room-1', date, startTime: '10:00', endTime: '11:00', reservedBy: 'Ana' },
  );

  const day = await get(`/reservations?date=${date}`);
  assert.equal(day.status, 200);
  assert.deepEqual(day.body, [created.body]);
});

test('GET /reservations lists that day across all rooms', async () => {
  const date = '2027-03-02';
  await post('/reservations', booking(date, { roomId: 'room-1' }));
  await post('/reservations', booking(date, { roomId: 'room-3', startTime: '12:00', endTime: '13:00' }));
  const { status, body } = await get(`/reservations?date=${date}`);
  assert.equal(status, 200);
  assert.deepEqual(body.map((reservation) => reservation.roomId).sort(), ['room-1', 'room-3']);
  assert.deepEqual((await get('/reservations?date=2027-03-03')).body, []);
});

test('GET /reservations with roomId lists only that room on that day (AC-01, AC-03)', async () => {
  const date = '2027-05-01';
  await post('/reservations', booking(date, { roomId: 'room-1' }));
  await post('/reservations', booking(date, { roomId: 'room-2' }));
  const filtered = await get(`/reservations?date=${date}&roomId=room-1`);
  assert.equal(filtered.status, 200);
  assert.deepEqual(filtered.body.map((reservation) => reservation.roomId), ['room-1']);
  assert.equal((await get(`/reservations?date=${date}`)).body.length, 2);
});

test('GET /reservations with roomId answers 200 and [] when the room has no reservations that day (AC-02)', async () => {
  const date = '2027-05-02';
  await post('/reservations', booking(date, { roomId: 'room-1' }));
  const { status, body } = await get(`/reservations?date=${date}&roomId=room-2`);
  assert.equal(status, 200);
  assert.deepEqual(body, []);
});

test('GET /reservations without a valid date answers 400 with a message for each case', async () => {
  for (const path of ['/reservations', '/reservations?date=2027-02-30', '/reservations?date=10-03-2027']) {
    const { status, body } = await get(path);
    assert.equal(status, 400, path);
    assert.equal(typeof body.error, 'string');
    assert.match(body.error, /no es válida/, path);
  }
});

test('GET /reservations with an unknown roomId answers 404 with a Spanish error (AC-04)', async () => {
  const { status, body } = await get('/reservations?date=2027-05-03&roomId=room-999');
  assert.equal(status, 404);
  assert.equal(body.error, 'La sala indicada no existe.');
});

test('GET /reservations with an empty roomId answers 400 and is not read as no filter (AC-05)', async () => {
  const date = '2027-05-04';
  await post('/reservations', booking(date));
  for (const roomId of ['', '%20%20']) {
    const { status, body } = await get(`/reservations?date=${date}&roomId=${roomId}`);
    assert.equal(status, 400, roomId);
    assert.equal(typeof body.error, 'string');
  }
});

test('GET /reservations with roomId still requires a valid date (AC-06)', async () => {
  for (const path of ['/reservations?roomId=room-1', '/reservations?date=2027-02-30&roomId=room-1']) {
    const { status, body } = await get(path);
    assert.equal(status, 400, path);
    assert.match(body.error, /no es válida/, path);
  }
});

test('an invalid date is answered before an unknown roomId (AC-07)', async () => {
  const { status, body } = await get('/reservations?date=2027-02-30&roomId=room-999');
  assert.equal(status, 400);
  assert.match(body.error, /no es válida/);
});

test('POST /reservations with bad data answers 400 and stores nothing', async () => {
  const date = '2027-03-04';
  const cases = [
    { ...booking(date), reservedBy: undefined },
    booking(date, { startTime: '24:00' }),
    booking(date, { endTime: '9:00' }),
    booking(date, { startTime: '11:00', endTime: '10:00' }),
    booking(date, { endTime: '10:00' }),
    booking('2027-02-30'),
    booking(date, { roomId: 42 }),
    [booking(date)],
  ];
  for (const payload of cases) {
    const { status, body } = await post('/reservations', payload);
    assert.equal(status, 400, JSON.stringify(payload));
    assert.equal(typeof body.error, 'string');
  }
  assert.deepEqual((await get(`/reservations?date=${date}`)).body, []);
});

test('malformed JSON in POST /reservations answers 400', async () => {
  const { status, body } = await request('/reservations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"roomId": ',
  });
  assert.equal(status, 400);
  assert.equal(typeof body.error, 'string');
});

test('a body over 10 KB answers 400 and stores nothing', async () => {
  const date = '2027-03-11';
  const { status, body } = await post('/reservations', booking(date, { reservedBy: 'x'.repeat(11 * 1024) }));
  assert.equal(status, 400);
  assert.match(body.error, /10 KB/);
  assert.deepEqual((await get(`/reservations?date=${date}`)).body, []);
});

test('POST /reservations for an unknown room answers 404 and stores nothing', async () => {
  const date = '2027-03-05';
  const { status, body } = await post('/reservations', booking(date, { roomId: 'room-404' }));
  assert.equal(status, 404);
  assert.equal(typeof body.error, 'string');
  assert.deepEqual((await get(`/reservations?date=${date}`)).body, []);
});

test('an overlapping reservation in the same room answers 409 and is not stored', async () => {
  const date = '2027-03-06';
  assert.equal((await post('/reservations', booking(date))).status, 201);
  const overlap = await post('/reservations', booking(date, { startTime: '10:30', endTime: '11:30' }));
  assert.equal(overlap.status, 409);
  assert.equal(typeof overlap.body.error, 'string');
  const day = await get(`/reservations?date=${date}`);
  assert.equal(day.body.length, 1);
  assert.equal(day.body[0].startTime, '10:00');
});

test('consecutive reservations and same hour in other rooms are accepted', async () => {
  const date = '2027-03-07';
  assert.equal((await post('/reservations', booking(date, { startTime: '09:00', endTime: '10:00' }))).status, 201);
  assert.equal((await post('/reservations', booking(date, { startTime: '10:00', endTime: '11:00' }))).status, 201);
  assert.equal((await post('/reservations', booking(date, { roomId: 'room-2', startTime: '10:00', endTime: '11:00' }))).status, 201);
  assert.equal((await get(`/reservations?date=${date}`)).body.length, 3);
});

test('DELETE removes the reservation and frees its hour', async () => {
  const date = '2027-03-08';
  const created = (await post('/reservations', booking(date))).body;
  const deleted = await request(`/reservations/${created.id}`, { method: 'DELETE' });
  assert.equal(deleted.status, 204);
  assert.equal(deleted.text, '');
  assert.deepEqual((await get(`/reservations?date=${date}`)).body, []);
  assert.equal((await post('/reservations', booking(date))).status, 201);
});

test('DELETE of an unknown id answers 404', async () => {
  const { status, body } = await request('/reservations/does-not-exist', { method: 'DELETE' });
  assert.equal(status, 404);
  assert.equal(typeof body.error, 'string');
});

test('errors 400, 404 and 405 carry a JSON error body', async () => {
  const unknownRoute = await get('/api/rooms');
  assert.equal(unknownRoute.status, 404);
  assert.equal(typeof unknownRoute.body.error, 'string');

  const wrongMethod = await request('/rooms', { method: 'POST' });
  assert.equal(wrongMethod.status, 405);
  assert.equal(typeof wrongMethod.body.error, 'string');

  const wrongMethodOnHealth = await request('/health', { method: 'DELETE' });
  assert.equal(wrongMethodOnHealth.status, 405);
});

test('every response carries the CORS origin header, whatever the method and status', async () => {
  const date = '2027-03-09';
  const created = await post('/reservations', booking(date));
  const responses = [
    await get('/rooms'),
    await get('/reservations'),
    await get('/nope'),
    created,
    await post('/reservations', booking(date, { startTime: '10:30', endTime: '11:30' })),
    await post('/reservations', booking(date, { endTime: '09:00' })),
    await request(`/reservations/${created.body.id}`, { method: 'DELETE' }),
    await request('/reservations/does-not-exist', { method: 'DELETE' }),
  ];
  assert.deepEqual(
    responses.map((response) => response.status),
    [200, 400, 404, 201, 409, 400, 204, 404],
  );
  for (const response of responses) {
    assert.equal(response.headers.get('access-control-allow-origin'), '*');
  }
});

test('OPTIONS answers 204 with the allowed methods and headers', async () => {
  const preflight = await request('/reservations', { method: 'OPTIONS' });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.text, '');
  assert.equal(preflight.headers.get('access-control-allow-origin'), '*');
  assert.equal(preflight.headers.get('access-control-allow-methods'), 'GET, POST, DELETE, OPTIONS');
  assert.equal(preflight.headers.get('access-control-allow-headers'), 'Content-Type');
});

test('a full store answers 503 and keeps nothing (AC-20)', async () => {
  const store = createStore({ maxReservations: 1 });
  const full = createApp({ store });
  await new Promise((resolve) => full.listen(0, resolve));
  const send = (payload) =>
    fetch(`http://localhost:${full.address().port}/reservations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  assert.equal((await send(booking('2027-04-01'))).status, 201);
  assert.equal((await send(booking('2027-04-02'))).status, 503);
  assert.equal(store.listReservationsByDate('2027-04-02').length, 0);
  full.closeAllConnections();
  full.close();
});
