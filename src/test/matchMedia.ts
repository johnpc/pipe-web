// jsdom ships no matchMedia. This stub understands `(min-width: Npx)` /
// `(max-width: Npx)`, so layout hooks can be driven by a viewport width.
let width = 1024;
const lists = new Set<{ query: string; matches: boolean; notify: () => void }>();

function evaluate(query: string): boolean {
  const min = /min-width:\s*(\d+)px/.exec(query);
  const max = /max-width:\s*(\d+)px/.exec(query);
  return (!min || width >= Number(min[1])) && (!max || width <= Number(max[1]));
}

function createList(query: string): MediaQueryList {
  const listeners = new Set<() => void>();
  const entry = {
    query,
    matches: evaluate(query),
    notify: (): void => listeners.forEach((l) => l()),
  };
  lists.add(entry);
  const list = {
    media: query,
    onchange: null,
    get matches(): boolean {
      return entry.matches;
    },
    addEventListener: (_type: string, cb: () => void): void => {
      listeners.add(cb);
    },
    removeEventListener: (_type: string, cb: () => void): void => {
      listeners.delete(cb);
    },
    addListener: (cb: () => void): void => {
      listeners.add(cb);
    },
    removeListener: (cb: () => void): void => {
      listeners.delete(cb);
    },
    dispatchEvent: (): boolean => true,
  };
  return list as unknown as MediaQueryList;
}

/** Sets the fake viewport width; every query whose answer changes fires `change`. */
export function setViewportWidth(px: number): void {
  width = px;
  for (const entry of lists) {
    const next = evaluate(entry.query);
    if (next === entry.matches) continue;
    entry.matches = next;
    entry.notify();
  }
}

export function installMatchMedia(): void {
  Object.defineProperty(window, 'matchMedia', { configurable: true, writable: true, value: createList });
}

/** Back to the default (tablet-sized) viewport with no leftover query lists. */
export function resetMatchMedia(): void {
  lists.clear();
  width = 1024;
}
