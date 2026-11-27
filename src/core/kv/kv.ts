// Typed key/value persistence over Web Storage — the web's UserDefaults. Every
// store takes its Storage so tests inject a fresh one; a corrupt or missing
// value yields the default instead of throwing.
export interface Kv<T> {
  get(): T;
  set(value: T): void;
  clear(): void;
}

export interface KvOptions<T> {
  key: string;
  fallback: T;
  storage?: Storage;
  /** Validates a parsed value; return null to fall back. */
  parse?: (raw: unknown) => T | null;
}

export function createKv<T>({ key, fallback, storage, parse }: KvOptions<T>): Kv<T> {
  const store = storage ?? defaultStorage();
  return {
    get(): T {
      const raw = store.getItem(key);
      if (raw === null) return fallback;
      try {
        const parsed: unknown = JSON.parse(raw);
        return parse ? (parse(parsed) ?? fallback) : (parsed as T);
      } catch {
        return fallback;
      }
    },
    set(value: T): void {
      store.setItem(key, JSON.stringify(value));
    },
    clear(): void {
      store.removeItem(key);
    },
  };
}

/** localStorage when the browser grants it (private mode may not); else memory. */
export function defaultStorage(): Storage {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.getItem('__probe');
      return localStorage;
    }
  } catch {
    // fall through to memory
  }
  return memoryStorage();
}

export function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length(): number {
      return map.size;
    },
    clear: (): void => map.clear(),
    getItem: (k: string): string | null => map.get(k) ?? null,
    key: (i: number): string | null => [...map.keys()][i] ?? null,
    removeItem: (k: string): void => {
      map.delete(k);
    },
    setItem: (k: string, v: string): void => {
      map.set(k, v);
    },
  };
}
