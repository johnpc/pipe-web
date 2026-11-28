import { describe, expect, it } from 'vitest';
import { DEFAULT_TAB, neighbourTab, PLAYER_TABS, tabForKey } from './playerTabs';

describe('playerTabs', () => {
  it('lists the six sections in pipe’s order, Queue first', () => {
    expect(PLAYER_TABS.map((t) => t.label)).toEqual([
      'Queue',
      'Up Next',
      'Chapters',
      'Info',
      'Comments',
      'Transcript',
    ]);
    expect(DEFAULT_TAB).toBe('queue');
  });
  it('moves to a neighbour and wraps at both ends', () => {
    expect(neighbourTab('queue', 1)).toBe('upNext');
    expect(neighbourTab('queue', -1)).toBe('transcript');
    expect(neighbourTab('transcript', 1)).toBe('queue');
  });
  it('maps arrow, Home and End keys; other keys are not handled', () => {
    expect(tabForKey('info', 'ArrowRight')).toBe('comments');
    expect(tabForKey('info', 'ArrowLeft')).toBe('chapters');
    expect(tabForKey('info', 'Home')).toBe('queue');
    expect(tabForKey('info', 'End')).toBe('transcript');
    expect(tabForKey('info', 'Enter')).toBeNull();
  });
});
