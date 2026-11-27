// A tiny observable store over a Kv: synchronous reads, persisted writes,
// React reads via useSyncExternalStore. The "ObservableObject" of this app.
import type { Kv } from '../kv/kv';

export interface Store<T> {
  get(): T;
  set(next: T | ((prev: T) => T)): void;
  subscribe(listener: () => void): () => void;
}

export function createStore<T>(kv: Kv<T>): Store<T> {
  let value = kv.get();
  const listeners = new Set<() => void>();
  return {
    get: (): T => value,
    set(next): void {
      value = typeof next === 'function' ? (next as (prev: T) => T)(value) : next;
      kv.set(value);
      for (const l of listeners) l();
    },
    subscribe(listener): () => void {
      listeners.add(listener);
      return (): void => {
        listeners.delete(listener);
      };
    },
  };
}

/** In-memory store (no persistence) for transient state. */
export function memoryStore<T>(initial: T): Store<T> {
  let value = initial;
  return createStore<T>({ get: () => value, set: (v) => (value = v), clear: () => undefined });
}
