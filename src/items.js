// Sample data: replace it with what this API really serves.
export const items = [
  { id: 'first', name: 'First' },
  { id: 'second', name: 'Second' },
];

export const findItem = (id) => items.find((item) => item.id === id) ?? null;
