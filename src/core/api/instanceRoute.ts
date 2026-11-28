// @stateMachine('Instance route')
// Which configured instance requests try first (pipe's InstanceRoute). After the primary
// proves unreachable and the fallback answers, requests go to the fallback first for
// HOLD_MS, so a dead primary costs its connection attempt once rather than on every
// request; when the hold lapses (or the primary answers again) the primary leads.
import { memoryStore, type Store } from '../store/store';
import { PipedError } from './client';

export type InstanceRoute = { kind: 'primary' } | { kind: 'fallback'; until: number };

/** How long a successful fallback stays first in line. */
export const HOLD_MS = 5 * 60_000;
export const PRIMARY_ROUTE: InstanceRoute = { kind: 'primary' };

/** Gateway statuses a proxy answers while the instance behind it is down. */
const UNREACHABLE_STATUSES = new Set([502, 503, 504]);

/** Whether the fallback hold is still in force at `now`. */
export function prefersFallback(route: InstanceRoute, now: number): boolean {
  return route.kind === 'fallback' && now < route.until;
}

/** The route after a request succeeded on `base`. */
export function routeAfterSuccess(base: string, primary: string, now: number): InstanceRoute {
  return base === primary ? PRIMARY_ROUTE : { kind: 'fallback', until: now + HOLD_MS };
}

/**
 * Whether a failure means "this instance is unreachable", so the next one is worth a try:
 * connectivity errors and gateway statuses. An instance's own verdict (4xx, 500, an error
 * envelope, bad JSON) is final and never re-asked elsewhere.
 */
export function isUnreachable(e: unknown): boolean {
  if (!(e instanceof PipedError)) return false;
  return e.kind === 'network' || (e.status !== undefined && UNREACHABLE_STATUSES.has(e.status));
}

/** The instance bases to try, in order; just the primary when no distinct fallback is configured. */
export function instanceOrder(
  primary: string,
  fallback: string,
  route: InstanceRoute,
  now: number,
): string[] {
  if (fallback === '' || fallback === primary) return [primary];
  return prefersFallback(route, now) ? [fallback, primary] : [primary, fallback];
}

/** One shared route serves the app: once the primary is known dead, every caller skips it for the hold. */
export const instanceRoute: Store<InstanceRoute> = memoryStore<InstanceRoute>(PRIMARY_ROUTE);
