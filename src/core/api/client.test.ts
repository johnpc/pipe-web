import { describe, expect, it } from 'vitest';
import { PipedError, describeError, fetchJson } from './client';

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

async function failure(fetch: () => Response, url = 'https://x/a'): Promise<PipedError> {
  try {
    await fetchJson(url, { fetch: async () => fetch() });
  } catch (e) {
    if (e instanceof PipedError) return e;
  }
  throw new Error('expected a PipedError');
}

describe('fetchJson', () => {
  it('returns parsed JSON', async () => {
    await expect(
      fetchJson<{ a: number }>('https://x/a', { fetch: async () => json({ a: 1 }) }),
    ).resolves.toEqual({
      a: 1,
    });
  });
  it('maps non-2xx to http errors with the envelope message', async () => {
    const err = await fetchJson('https://x/a', {
      fetch: async () => json({ error: 'E', message: 'Video unavailable' }, 500),
    }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(PipedError);
    expect((err as PipedError).message).toBe('Video unavailable');
    expect((err as PipedError).status).toBe(500);
  });
  it('words a plain 404 and a plain 503', async () => {
    const e404 = await failure(() => new Response('nope', { status: 404 }));
    expect(e404.message).toBe('Not found on this instance');
    const e503 = await failure(() => new Response('', { status: 503 }));
    expect(e503.message).toBe('The instance answered 503');
  });
  it('treats a 200 error envelope as an error', async () => {
    const err = await failure(() => json({ error: 'Boom' }));
    expect(err.kind).toBe('http');
    expect(err.message).toBe('Boom');
  });
  it('maps connectivity failures and bad bodies', async () => {
    const net = await failure(() => {
      throw new TypeError('Failed to fetch');
    }, 'https://host.example/a');
    expect(net.kind).toBe('network');
    expect(net.message).toContain('host.example');
    const dec = await failure(() => new Response('<html>', { status: 200 }));
    expect(dec.kind).toBe('decode');
  });
  it('lets aborts through untouched', async () => {
    const abort = new DOMException('x', 'AbortError');
    await expect(
      fetchJson('https://x/a', {
        fetch: async () => {
          throw abort;
        },
      }),
    ).rejects.toBe(abort);
  });
  it('describes errors for the UI', () => {
    expect(describeError(new PipedError('no-instance', ''))).toContain('Settings');
    expect(describeError(new PipedError('http', 'nope'))).toBe('nope');
    expect(describeError(new Error('e'))).toBe('e');
    expect(describeError('?')).toBe('Something went wrong');
  });
});
