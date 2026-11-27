import { describe, expect, it } from 'vitest';
import { channelIdFrom, playlistIdFrom, videoIdFrom } from './ids';

describe('ids', () => {
  it('extracts video ids', () => {
    expect(videoIdFrom('/watch?v=abc123')).toBe('abc123');
    expect(videoIdFrom('/watch?list=x&v=abc')).toBe('abc');
    expect(videoIdFrom('/raw')).toBe('raw');
  });
  it('extracts channel ids', () => {
    expect(channelIdFrom('/channel/UC1')).toBe('UC1');
    expect(channelIdFrom('/c/handle')).toBeNull();
    expect(channelIdFrom(null)).toBeNull();
  });
  it('extracts playlist ids', () => {
    expect(playlistIdFrom('/playlist?list=PL1')).toBe('PL1');
    expect(playlistIdFrom('PL2')).toBe('PL2');
  });
});
