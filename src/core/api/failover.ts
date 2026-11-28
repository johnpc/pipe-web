// Every Piped read goes through here: try the primary instance, and when it is
// unreachable send the same request to the configured fallback (pipe's InstanceFailover).
import type { Store } from '../store/store';
import type { Settings } from '../settings/settings';
import {
  instanceOrder,
  instanceRoute,
  isUnreachable,
  routeAfterSuccess,
  type InstanceRoute,
} from './instanceRoute';
import { piped } from './piped';

export interface Instances {
  primary: string;
  /** '' = none configured. */
  fallback: string;
}

export interface FailoverDeps {
  route?: Store<InstanceRoute>;
  now?: () => number;
}

export const instancesOf = (s: Pick<Settings, 'instance' | 'fallbackInstance'>): Instances => ({
  primary: s.instance,
  fallback: s.fallbackInstance,
});

const sameRoute = (a: InstanceRoute, b: InstanceRoute): boolean =>
  a.kind === b.kind && (a.kind !== 'fallback' || b.kind !== 'fallback' || a.until === b.until);

/** A success on `base` decides which instance leads next; the store only changes when the route does. */
function recordSuccess(route: Store<InstanceRoute>, base: string, primary: string, now: number): void {
  const next = routeAfterSuccess(base, primary, now);
  if (!sameRoute(route.get(), next)) route.set(next);
}

/** Whether a failure on the instance at `index` of `count` hands over to the next one. */
const handsOver = (e: unknown, index: number, count: number): boolean =>
  index < count - 1 && isUnreachable(e);

/**
 * Runs `call` against each instance in route order until one answers; a reached instance's
 * verdict (even an error) is final. A success records which instance led (the sticky route).
 */
export async function withFailover<T>(
  { primary, fallback }: Instances,
  call: (base: string) => Promise<T>,
  { route = instanceRoute, now = Date.now }: FailoverDeps = {},
): Promise<T> {
  const bases = instanceOrder(primary, fallback, route.get(), now());
  for (const [i, base] of bases.entries()) {
    try {
      const result = await call(base);
      recordSuccess(route, base, primary, now());
      return result;
    } catch (e) {
      if (!handsOver(e, i, bases.length)) throw e;
    }
  }
  throw new Error('unreachable');
}

type PipedCall<A extends unknown[], T> = (base: string, ...args: A) => Promise<T>;
type FailoverCall<A extends unknown[], T> = (instances: Instances, ...args: A) => Promise<T>;

/** Lifts a `piped.*` call from "one base" to "the configured instances with failover". */
export function failing<A extends unknown[], T>(fn: PipedCall<A, T>): FailoverCall<A, T> {
  return (instances, ...args) => withFailover(instances, (base) => fn(base, ...args));
}

/** The typed Piped calls, each taking the configured instances instead of one base. */
export const pipedFailover = {
  search: failing(piped.search),
  suggestions: failing(piped.suggestions),
  trending: failing(piped.trending),
  streams: failing(piped.streams),
  channel: failing(piped.channel),
  channelTab: failing(piped.channelTab),
  channelPlaylists: failing(piped.channelPlaylists),
  channelNextPage: failing(piped.channelNextPage),
  playlist: failing(piped.playlist),
  comments: failing(piped.comments),
};
