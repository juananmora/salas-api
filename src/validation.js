const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const isFilledString = (value) => typeof value === 'string' && value.trim() !== '';

// Formato YYYY-MM-DD y fecha real: rechaza 2027-02-30 comprobando la ida y vuelta por Date.
export const isValidDate = (value) => {
  const match = typeof value === 'string' ? DATE_PATTERN.exec(value) : null;
  if (!match) return false;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
};

export const isValidTime = (value) => typeof value === 'string' && TIME_PATTERN.test(value);

// Devuelve { value } con solo los campos de la reserva, o { error } con un mensaje en español.
// Las horas ya validadas en HH:MM con ceros se comparan como texto, en orden cronológico.
export const parseReservation = (body) => {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { error: 'El cuerpo debe ser un objeto JSON con los datos de la reserva.' };
  }
  const { roomId, date, startTime, endTime, reservedBy } = body;
  if (!isFilledString(roomId) || !isFilledString(reservedBy)) {
    return { error: 'Faltan roomId o reservedBy, o no son texto.' };
  }
  if (roomId.length > 64 || reservedBy.length > 100) {
    return { error: 'roomId admite 64 caracteres como máximo y reservedBy 100.' };
  }
  if (!isValidDate(date)) {
    return { error: 'La fecha debe ser real y tener formato YYYY-MM-DD.' };
  }
  if (!isValidTime(startTime) || !isValidTime(endTime)) {
    return { error: 'Las horas deben tener formato HH:MM, de 00:00 a 23:59.' };
  }
  if (endTime <= startTime) {
    return { error: 'La hora de fin debe ser posterior a la de inicio.' };
  }
  return { value: { roomId, date, startTime, endTime, reservedBy } };
};
