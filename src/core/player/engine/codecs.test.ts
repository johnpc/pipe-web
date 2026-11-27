import { describe, expect, it } from 'vitest';
import { elementCanPlay, mimeWithCodec } from './codecs';

describe('codecs', () => {
  it('builds precise mime strings', () => {
    expect(mimeWithCodec('audio/mp4', 'mp4a.40.2')).toBe('audio/mp4; codecs="mp4a.40.2"');
    expect(mimeWithCodec('audio/webm', null)).toBe('audio/webm');
  });
  it('asks the element', () => {
    const el = {
      canPlayType: (m: string) => (m.includes('opus') ? 'probably' : ''),
    } as unknown as HTMLMediaElement;
    const can = elementCanPlay(el);
    expect(can('audio/webm', 'opus')).toBe(true);
    expect(can('audio/mp4', 'mp4a.40.2')).toBe(false);
  });
});
