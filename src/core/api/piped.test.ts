import { describe, expect, it, vi } from 'vitest';
import { PipedError } from './client';
import { piped, sponsorSegments } from './piped';

const ok = (body: unknown): Response => new Response(JSON.stringify(body), { status: 200 });

describe('piped', () => {
  it('refuses to call without an instance', () => {
    expect(() => piped.trending('', 'US')).toThrow(PipedError);
  });
  it('hits the right URL for each call', async () => {
    const fetch = vi.fn(async () => ok({}));
    const d = { fetch };
    await piped.search('https://b', 'q', 'all', d);
    await piped.suggestions('https://b', 'q', d);
    await piped.trending('https://b', 'US', d);
    await piped.streams('https://b', 'v', d);
    await piped.channel('https://b', 'c', d);
    await piped.channelTab('https://b', 't', d);
    await piped.channelPlaylists('https://b', 'p', d);
    await piped.channelNextPage('https://b', 'c', 'n', d);
    await piped.playlist('https://b', 'pl', d);
    await piped.comments('https://b', 'v', d);
    const urls = fetch.mock.calls.map((c) => (c as unknown as [string])[0]);
    expect(urls).toEqual([
      'https://b/search?q=q&filter=all',
      'https://b/suggestions?query=q',
      'https://b/trending?region=US',
      'https://b/streams/v',
      'https://b/channel/c',
      'https://b/channels/tabs?data=t',
      'https://b/channels/tabs?data=p',
      'https://b/nextpage/channel/c?nextpage=n',
      'https://b/playlists/pl',
      'https://b/comments/v',
    ]);
  });
  it('sponsorSegments is best effort', async () => {
    expect(
      await sponsorSegments('https://sb', 'v', {
        fetch: async () => ok([{ category: 'sponsor', segment: [1, 2] }]),
      }),
    ).toHaveLength(1);
    expect(
      await sponsorSegments('https://sb', 'v', { fetch: async () => new Response('', { status: 404 }) }),
    ).toEqual([]);
    expect(await sponsorSegments('https://sb', 'v', { fetch: async () => ok({ not: 'array' }) })).toEqual([]);
  });
});
