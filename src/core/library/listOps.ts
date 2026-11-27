// Pure list operations shared by history, saved and following: newest-first,
// de-duplicated by id, capped.
export function upsertFront<T>(list: T[], item: T, idOf: (t: T) => string, cap = 500): T[] {
  const id = idOf(item);
  return [item, ...list.filter((t) => idOf(t) !== id)].slice(0, cap);
}

export function removeById<T>(list: T[], id: string, idOf: (t: T) => string): T[] {
  return list.filter((t) => idOf(t) !== id);
}

export function toggleById<T>(list: T[], item: T, idOf: (t: T) => string): T[] {
  return list.some((t) => idOf(t) === idOf(item))
    ? removeById(list, idOf(item), idOf)
    : upsertFront(list, item, idOf);
}
