import { describe, expect, it, vi } from 'vitest';
import { memoryStore } from '../store/store';
import { PipedError } from './client';
import { failing, instancesOf, pipedFailover, withFailover } from './failover';
import { HOLD_MS, PRIMARY_ROUTE, type InstanceRoute } from './instanceRoute';

const A = 'https://a';
const B = 'https://b';
const both = { primary: A, fallback: B };
const dead = (base: string): never => {
  throw new PipedError('network', `Could not reach ${base}`);
};
const deps = (): { route: ReturnType<typeof memoryStore<InstanceRoute>>; now: () => number } => ({
  route: memoryStore<InstanceRoute>(PRIMARY_ROUTE),
  now: () => 1000,
});

describe('withFailover', () => {
  it('asks the primary first and never touches the fallback when it answers', async () => {
    const d = deps();
    const call = vi.fn(async (base: string) => `from ${base}`);
    expect(await withFailover(both, call, d)).toBe('from https://a');
    expect(call.mock.calls).toEqual([[A]]);
    expect(d.route.get()).toEqual(PRIMARY_ROUTE);
  });
  it('moves to the fallback when the primary is unreachable and then keeps preferring it', async () => {
    const d = deps();
    const call = vi.fn(async (base: string) => (base === A ? dead(base) : `from ${base}`));
    expect(await withFailover(both, call, d)).toBe('from https://b');
    expect(d.route.get()).toEqual({ kind: 'fallback', until: 1000 + HOLD_MS });
    call.mockClear();
    expect(await withFailover(both, call, d)).toBe('from https://b');
    expect(call.mock.calls).toEqual([[B]]);
  });
  it('tries the primary again once the hold lapses and goes back to it when it answers', async () => {
    const d = deps();
    d.route.set({ kind: 'fallback', until: 999 });
    const call = vi.fn(async (base: string) => `from ${base}`);
    expect(await withFailover(both, call, d)).toBe('from https://a');
    expect(call.mock.calls).toEqual([[A]]);
    expect(d.route.get()).toEqual(PRIMARY_ROUTE);
  });
  it('treats an instance verdict as final: 4xx, 500 and envelopes are never re-asked', async () => {
    const d = deps();
    const verdict = new PipedError('http', 'Video unavailable', 404);
    const call = vi.fn(async () => {
      throw verdict;
    });
    await expect(withFailover(both, call, d)).rejects.toBe(verdict);
    expect(call).toHaveBeenCalledTimes(1);
    const server = vi.fn(async () => {
      throw new PipedError('http', 'The instance answered 500', 500);
    });
    await expect(withFailover(both, server, d)).rejects.toThrow('500');
    expect(server).toHaveBeenCalledTimes(1);
  });
  it('retries gateway statuses on the fallback and surfaces the last error when both are down', async () => {
    const d = deps();
    const gateway = vi.fn(async (base: string) => {
      if (base === A) throw new PipedError('http', 'The instance answered 503', 503);
      return 'ok';
    });
    expect(await withFailover(both, gateway, d)).toBe('ok');
    const allDead = vi.fn(async (base: string) => dead(base));
    await expect(withFailover(both, allDead, deps())).rejects.toThrow('Could not reach https://b');
    expect(allDead).toHaveBeenCalledTimes(2);
  });
  it('is a plain call without a fallback, including the no-instance verdict', async () => {
    const d = deps();
    const call = vi.fn(async (base: string) => dead(base));
    await expect(withFailover({ primary: A, fallback: '' }, call, d)).rejects.toThrow('https://a');
    expect(call).toHaveBeenCalledTimes(1);
    await expect(pipedFailover.trending({ primary: '', fallback: B }, 'US')).rejects.toBeInstanceOf(
      PipedError,
    );
  });
  it('lifts the typed piped calls and reads both instances from Settings', async () => {
    const ok = new Response(JSON.stringify({ items: [] }), { status: 200 });
    const fetch = vi.fn(async (url: string) => (url.startsWith(A) ? dead(url) : ok.clone()));
    const route = memoryStore<InstanceRoute>(PRIMARY_ROUTE);
    const lifted = failing((base: string, q: string, d?: { fetch: typeof fetch }) =>
      withFailover({ primary: base, fallback: '' }, () =>
        Promise.resolve(`${base}/${q}/${String(d?.fetch !== undefined)}`),
      ),
    );
    expect(await lifted(both, 'x', { fetch })).toBe('https://a/x/true');
    expect(instancesOf({ instance: A, fallbackInstance: B })).toEqual(both);
    const body = await withFailover(
      both,
      (base) => pipedFailover.search({ primary: base, fallback: '' }, 'q', 'all', { fetch }),
      {
        route,
      },
    );
    expect(body).toEqual({ items: [] });
    expect(fetch.mock.calls.map((c) => c[0])).toEqual([
      `${A}/search?q=q&filter=all`,
      `${B}/search?q=q&filter=all`,
    ]);
  });
});
