// A tiny observable store over a Kv: synchronous reads, persisted writes,
// React reads via useSyncExternalStore. The "ObservableObject" of this app.
import type { Kv } from '../kv/kv';
import { createListeners } from './listeners';

export interface Store<T> {
  get(): T;
  set(next: T | ((prev: T) => T)): void;
  subscribe(listener: () => void): () => void;
}

const resolve = <T>(next: T | ((prev: T) => T), prev: T): T =>
  typeof next === 'function' ? (next as (prev: T) => T)(prev) : next;

export function createStore<T>(kv: Kv<T>): Store<T> {
  let value = kv.get();
  const listeners = createListeners<T>();
  return {
    get: (): T => value,
    set(next): void {
      value = resolve(next, value);
      kv.set(value);
      listeners.emit(value);
    },
    subscribe: listeners.subscribe,
  };
}

/** In-memory store (no persistence) for transient state. */
export function memoryStore<T>(initial: T): Store<T> {
  let value = initial;
  return createStore<T>({ get: () => value, set: (v) => (value = v), clear: () => undefined });
}
