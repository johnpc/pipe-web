import { describe, expect, it } from 'vitest';
import { PipedError } from './client';
import {
  HOLD_MS,
  PRIMARY_ROUTE,
  instanceOrder,
  instanceRoute,
  isUnreachable,
  prefersFallback,
  routeAfterSuccess,
} from './instanceRoute';

describe('instanceRoute', () => {
  it('holds the fallback first for five minutes after it answered', () => {
    const route = routeAfterSuccess('https://b', 'https://a', 1000);
    expect(route).toEqual({ kind: 'fallback', until: 1000 + HOLD_MS });
    expect(prefersFallback(route, 1000 + HOLD_MS - 1)).toBe(true);
    expect(prefersFallback(route, 1000 + HOLD_MS)).toBe(false);
    expect(routeAfterSuccess('https://a', 'https://a', 1000)).toEqual(PRIMARY_ROUTE);
    expect(prefersFallback(PRIMARY_ROUTE, 0)).toBe(false);
  });
  it('orders the instances by route and skips an absent or identical fallback', () => {
    expect(instanceOrder('https://a', '', PRIMARY_ROUTE, 0)).toEqual(['https://a']);
    expect(instanceOrder('https://a', 'https://a', PRIMARY_ROUTE, 0)).toEqual(['https://a']);
    expect(instanceOrder('https://a', 'https://b', PRIMARY_ROUTE, 0)).toEqual(['https://a', 'https://b']);
    const held = { kind: 'fallback', until: 10 } as const;
    expect(instanceOrder('https://a', 'https://b', held, 5)).toEqual(['https://b', 'https://a']);
    expect(instanceOrder('https://a', 'https://b', held, 10)).toEqual(['https://a', 'https://b']);
  });
  it('treats only connectivity and gateway failures as unreachable', () => {
    expect(isUnreachable(new PipedError('network', 'x'))).toBe(true);
    expect(isUnreachable(new PipedError('http', 'x', 502))).toBe(true);
    expect(isUnreachable(new PipedError('http', 'x', 503))).toBe(true);
    expect(isUnreachable(new PipedError('http', 'x', 504))).toBe(true);
    expect(isUnreachable(new PipedError('http', 'x', 500))).toBe(false);
    expect(isUnreachable(new PipedError('http', 'x', 404))).toBe(false);
    expect(isUnreachable(new PipedError('http', 'envelope'))).toBe(false);
    expect(isUnreachable(new PipedError('decode', 'x'))).toBe(false);
    expect(isUnreachable(new PipedError('no-instance', 'x'))).toBe(false);
    expect(isUnreachable(new TypeError('x'))).toBe(false);
  });
  it('starts the app on the primary', () => {
    expect(instanceRoute.get()).toEqual(PRIMARY_ROUTE);
  });
});
