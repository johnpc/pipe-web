import { describe, expect, it } from 'vitest';
import { channelLookupPath, endpoints, normalizeInstance, sponsorSegmentsUrl } from './endpoints';

const B = 'https://api.example';
describe('endpoints', () => {
  it('builds every Piped URL', () => {
    expect(endpoints.search(B, 'a b')).toBe(`${B}/search?q=a%20b&filter=all`);
    expect(endpoints.search(B, 'a', 'channels')).toBe(`${B}/search?q=a&filter=channels`);
    expect(endpoints.suggestions(B, 'q')).toBe(`${B}/suggestions?query=q`);
    expect(endpoints.trending(B, 'US')).toBe(`${B}/trending?region=US`);
    expect(endpoints.streams(B, 'v1')).toBe(`${B}/streams/v1`);
    expect(endpoints.channel(B, 'c')).toBe(`${B}/channel/c`);
    expect(endpoints.channelTab(B, 'd=1')).toBe(`${B}/channels/tabs?data=d%3D1`);
    expect(endpoints.channelNextPage(B, 'c', 'n')).toBe(`${B}/nextpage/channel/c?nextpage=n`);
    expect(endpoints.playlist(B, 'p')).toBe(`${B}/playlists/p`);
    expect(endpoints.comments(B, 'v')).toBe(`${B}/comments/v`);
    expect(endpoints.healthz(B)).toBe(`${B}/healthz`);
  });
  it('builds the SponsorBlock URL with every category', () => {
    const url = sponsorSegmentsUrl('https://sb', 'id');
    expect(url.startsWith('https://sb/api/skipSegments?videoID=id&category=sponsor')).toBe(true);
    expect(url).toContain('category=outro');
  });
  it('normalises instance input', () => {
    expect(normalizeInstance(' pipedapi.example/ ')).toBe('https://pipedapi.example');
    expect(normalizeInstance('http://127.0.0.1:8090/')).toBe('http://127.0.0.1:8090');
    expect(normalizeInstance('  ')).toBe('');
  });
});

describe('channelLookupPath', () => {
  it('maps ids, handles and legacy names onto the Piped lookup routes', () => {
    expect(channelLookupPath('UCX6OQ3DkcsbYNE6H8uQQuVA')).toBe('/channel/UCX6OQ3DkcsbYNE6H8uQQuVA');
    expect(channelLookupPath('@MrBeast')).toBe('/@/MrBeast');
    expect(channelLookupPath('c:MrBeast6000')).toBe('/c/MrBeast6000');
    expect(channelLookupPath('user:Mr Beast')).toBe('/user/Mr%20Beast');
    expect(endpoints.channel('https://i', '@MrBeast')).toBe('https://i/@/MrBeast');
  });
});
