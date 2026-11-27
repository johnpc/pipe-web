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

/** JSON-decodes a stored string; anything corrupt or vetoed by `parse` is the fallback. */
function decode<T>(raw: string, { fallback, parse }: KvOptions<T>): T {
  try {
    const parsed: unknown = JSON.parse(raw);
    return parse ? (parse(parsed) ?? fallback) : (parsed as T);
  } catch {
    return fallback;
  }
}

export function createKv<T>(options: KvOptions<T>): Kv<T> {
  const { key, fallback } = options;
  const store = options.storage ?? defaultStorage();
  return {
    get(): T {
      const raw = store.getItem(key);
      return raw === null ? fallback : decode(raw, options);
    },
    set(value): void {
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

const orNull = (v: string | undefined): string | null => v ?? null;
const keyAt = (map: Map<string, string>, i: number): string | null => orNull([...map.keys()][i]);

function storageOver(map: Map<string, string>): Storage {
  return {
    get length(): number {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k) => orNull(map.get(k)),
    key: (i) => keyAt(map, i),
    removeItem: (k) => {
      map.delete(k);
    },
    setItem: (k, v) => {
      map.set(k, v);
    },
  };
}

export function memoryStorage(): Storage {
  return storageOver(new Map());
}
