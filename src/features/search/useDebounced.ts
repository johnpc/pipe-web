import { useEffect, useState } from 'react';

/** The value, settled for `ms` — search-as-you-type without a request per keystroke. */
export function useDebounced<T>(value: T, ms = 300): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setSettled(value), ms);
    return (): void => window.clearTimeout(t);
  }, [value, ms]);
  return settled;
}
