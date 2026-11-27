import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, isConfigured, parseSettings } from './settings';

describe('parseSettings', () => {
  it('merges partial and ignores wrong types', () => {
    expect(parseSettings({ instance: 'https://a', videoMode: 'yes', playbackRate: 2 })).toEqual({
      ...DEFAULT_SETTINGS,
      instance: 'https://a',
      playbackRate: 2,
    });
  });
  it('rejects non-objects', () => {
    expect(parseSettings(null)).toBeNull();
    expect(parseSettings('x')).toBeNull();
  });
  it('knows when an instance is configured', () => {
    expect(isConfigured(DEFAULT_SETTINGS)).toBe(false);
    expect(isConfigured({ instance: 'https://a' })).toBe(true);
  });
});
