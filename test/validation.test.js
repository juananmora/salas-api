import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isValidDate, isValidTime, parseReservation } from '../src/validation.js';

test('isValidDate accepts real YYYY-MM-DD dates only', () => {
  assert.equal(isValidDate('2028-02-29'), true);
  assert.equal(isValidDate('2027-02-29'), false);
  assert.equal(isValidDate('2027-02-30'), false);
  assert.equal(isValidDate('2027-13-01'), false);
  assert.equal(isValidDate('2027-1-01'), false);
  assert.equal(isValidDate(undefined), false);
});

test('isValidTime accepts 00:00 to 23:59 in 24 h format only', () => {
  assert.equal(isValidTime('00:00'), true);
  assert.equal(isValidTime('23:59'), true);
  assert.equal(isValidTime('24:00'), false);
  assert.equal(isValidTime('9:00'), false);
  assert.equal(isValidTime('10:60'), false);
});

test('parseReservation returns only the reservation fields, or an error', () => {
  const valid = { roomId: 'room-1', date: '2027-03-01', startTime: '10:00', endTime: '11:00', reservedBy: 'Ana', extra: 1 };
  assert.deepEqual(parseReservation(valid), {
    value: { roomId: 'room-1', date: '2027-03-01', startTime: '10:00', endTime: '11:00', reservedBy: 'Ana' },
  });
  assert.match(parseReservation({ ...valid, endTime: '10:00' }).error, /posterior/);
  assert.match(parseReservation(null).error, /objeto JSON/);
});

test('roomId and reservedBy have a maximum length (AC-19)', () => {
  const booking = { roomId: 'room-1', date: '2027-03-01', startTime: '10:00', endTime: '11:00', reservedBy: 'Ana' };
  assert.ok(parseReservation({ ...booking, reservedBy: 'a'.repeat(100) }).value);
  assert.ok(parseReservation({ ...booking, reservedBy: 'a'.repeat(101) }).error);
  assert.ok(parseReservation({ ...booking, roomId: 'r'.repeat(65) }).error);
});

