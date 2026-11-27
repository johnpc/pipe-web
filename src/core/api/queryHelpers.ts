import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { useSettings } from '../settings/useSettings';
import type { ClientDeps } from './client';

export const MINUTE = 60_000;

export function useInstance(): string {
  return useSettings().settings.instance;
}

/** A read keyed by instance + `key`, disabled until an instance exists and `id` is known. */
export function useInstanceQuery<T>(
  key: string,
  id: string | null,
  fn: (base: string, id: string, d: ClientDeps) => Promise<T>,
  staleTime = 5 * MINUTE,
): UseQueryResult<T> {
  const base = useInstance();
  return useQuery({
    queryKey: [key, base, id],
    queryFn: ({ signal }) => fn(base, id ?? '', { signal }),
    enabled: base !== '' && id !== null,
    staleTime,
  });
}
