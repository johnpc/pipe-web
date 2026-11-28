import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useSettings } from '../settings/useSettings';
import type { ClientDeps } from './client';
import { instancesOf, type Instances } from './failover';

export const MINUTE = 60_000;

export function useInstance(): string {
  return useSettings().settings.instance;
}

/** The primary and fallback instances from Settings, for the failover-aware calls. */
export function useInstances(): Instances {
  const { instance, fallbackInstance } = useSettings().settings;
  return useMemo(() => instancesOf({ instance, fallbackInstance }), [instance, fallbackInstance]);
}

/** A read keyed by the primary instance + `key`, disabled until an instance exists and `id` is known. */
export function useInstanceQuery<T>(
  key: string,
  id: string | null,
  fn: (instances: Instances, id: string, d: ClientDeps) => Promise<T>,
  staleTime = 5 * MINUTE,
): UseQueryResult<T> {
  const instances = useInstances();
  return useQuery({
    queryKey: [key, instances.primary, id],
    queryFn: ({ signal }) => fn(instances, id ?? '', { signal }),
    enabled: instances.primary !== '' && id !== null,
    staleTime,
  });
}
