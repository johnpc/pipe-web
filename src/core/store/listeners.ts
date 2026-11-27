// A set of callbacks with one emit; the subscribe half of every store and engine.
export interface Listeners<T> {
  emit(value: T): void;
  /** Returns the unsubscribe. */
  subscribe(listener: (value: T) => void): () => void;
}

export function createListeners<T>(): Listeners<T> {
  const set = new Set<(value: T) => void>();
  return {
    emit: (value) => set.forEach((l) => l(value)),
    subscribe(listener) {
      set.add(listener);
      return (): void => {
        set.delete(listener);
      };
    },
  };
}
