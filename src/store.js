import { randomUUID } from 'node:crypto';

const sampleRooms = [
  { id: 'room-1', name: 'Sala Aurora', capacity: 4 },
  { id: 'room-2', name: 'Sala Brisa', capacity: 8 },
  { id: 'room-3', name: 'Sala Cedro', capacity: 12 },
];

// Almacén en memoria. Cada aplicación crea el suyo, así cada instancia (y cada test) arranca limpia.
export const createStore = ({ maxReservations = 1000 } = {}) => {
  const rooms = sampleRooms.map((room) => ({ ...room }));
  const reservations = [];

  return {
    listRooms: () => rooms.map((room) => ({ ...room })),
    findRoom: (id) => {
      const room = rooms.find((candidate) => candidate.id === id);
      return room ? { ...room } : null;
    },
    // Sin roomId devuelve las reservas de todas las salas del día; con él, solo las de esa sala.
    listReservationsByDate: (date, roomId) =>
      reservations.filter(
        (reservation) =>
          reservation.date === date && (roomId === undefined || reservation.roomId === roomId),
      ),
    // Intervalo abierto: una reserva que acaba a las 10:00 no choca con otra que empieza a las 10:00.
    hasOverlap: ({ roomId, date, startTime, endTime }) =>
      reservations.some(
        (reservation) =>
          reservation.roomId === roomId &&
          reservation.date === date &&
          reservation.startTime < endTime &&
          startTime < reservation.endTime,
      ),
    // El almacén vive en memoria: sin tope, cualquiera podría agotarla.
    isFull: () => reservations.length >= maxReservations,
    addReservation: ({ roomId, date, startTime, endTime, reservedBy }) => {
      const reservation = { id: randomUUID(), roomId, date, startTime, endTime, reservedBy };
      reservations.push(reservation);
      return reservation;
    },
    removeReservation: (id) => {
      const index = reservations.findIndex((reservation) => reservation.id === id);
      if (index === -1) return false;
      reservations.splice(index, 1);
      return true;
    },
  };
};
