import { describe, expect, it } from 'vitest';
import { parseStartTime, watchPath, youtubeRedirect } from './youtubeUrls';

describe('parseStartTime', () => {
  it('reads seconds, s/m/h forms and rejects junk', () => {
    expect(parseStartTime('90')).toBe(90);
    expect(parseStartTime('90s')).toBe(90);
    expect(parseStartTime('1m30s')).toBe(90);
    expect(parseStartTime('1h2m3s')).toBe(3723);
    expect(parseStartTime('2m')).toBe(120);
    expect(parseStartTime('')).toBeNull();
    expect(parseStartTime('abc')).toBeNull();
    expect(parseStartTime(null)).toBeNull();
  });
});

describe('watchPath', () => {
  it('keeps a valid start time and a playlist', () => {
    expect(watchPath('gar4U3n-ILY')).toBe('/watch?v=gar4U3n-ILY');
    expect(watchPath('gar4U3n-ILY', new URLSearchParams('t=1m&list=PL1&x=1'))).toBe(
      '/watch?v=gar4U3n-ILY&t=1m&list=PL1',
    );
    expect(watchPath('a', new URLSearchParams('start=10'))).toBe('/watch?v=a&t=10');
    expect(watchPath('a', new URLSearchParams('t=later'))).toBe('/watch?v=a');
  });
});

describe('youtubeRedirect', () => {
  it.each([
    ['/gar4U3n-ILY', '', '/watch?v=gar4U3n-ILY'],
    ['/gar4U3n-ILY', '?t=42', '/watch?v=gar4U3n-ILY&t=42'],
    ['/shorts/gar4U3n-ILY', '', '/watch?v=gar4U3n-ILY'],
    ['/embed/gar4U3n-ILY', '?start=5', '/watch?v=gar4U3n-ILY&t=5'],
    ['/v/gar4U3n-ILY', '', '/watch?v=gar4U3n-ILY'],
    ['/e/gar4U3n-ILY', '', '/watch?v=gar4U3n-ILY'],
    ['/live/gar4U3n-ILY', '', '/watch?v=gar4U3n-ILY'],
    ['/watch/gar4U3n-ILY', '', '/watch?v=gar4U3n-ILY'],
    ['/results', '?search_query=mr+beast', '/search?q=mr%20beast'],
    ['/results', '', '/search?q='],
    ['/playlist/PL123', '', '/playlist?list=PL123'],
    ['/feed/subscriptions', '', '/'],
    ['/feed/history', '', '/recents'],
    ['/feed/library', '', '/saved'],
    ['/feed/channels', '', '/following'],
    ['/feed/whatever', '', '/'],
    ['/hashtag/pipe', '', '/search?q=%23pipe'],
    ['/@MrBeast', '', '/channel/%40MrBeast'],
    ['/@MrBeast/videos', '', '/channel/%40MrBeast'],
    ['/c/MrBeast6000', '', '/channel/c:MrBeast6000'],
    ['/user/MrBeast6000/videos', '', '/channel/user:MrBeast6000'],
    ['/channel/UCX6OQ3DkcsbYNE6H8uQQuVA/videos', '', '/channel/UCX6OQ3DkcsbYNE6H8uQQuVA'],
  ])('%s%s → %s', (path, search, expected) => {
    expect(youtubeRedirect(path, search)).toBe(expected);
  });
  it('returns null for paths neither app knows', () => {
    expect(youtubeRedirect('/', '')).toBeNull();
    expect(youtubeRedirect('/nope', '')).toBeNull();
    expect(youtubeRedirect('/shorts/short', '')).toBeNull();
    expect(youtubeRedirect('/c', '')).toBeNull();
    expect(youtubeRedirect('/toolongtobeanid12', '')).toBeNull();
  });
});
