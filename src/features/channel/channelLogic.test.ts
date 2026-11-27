import { describe, expect, it } from 'vitest';
import { followedFrom, isFollowing, sections, toggleFollow } from './channelLogic';

const c = { id: 'UC1', name: 'N', avatarUrl: 'a', relatedStreams: [] };
describe('channelLogic', () => {
  it('follows and unfollows', () => {
    const once = toggleFollow([], c);
    expect(once).toEqual([{ id: 'UC1', name: 'N', thumbnail: 'a' }]);
    expect(isFollowing(once, 'UC1')).toBe(true);
    expect(toggleFollow(once, c)).toEqual([]);
    expect(followedFrom({ ...c, avatarUrl: null }).thumbnail).toBe('');
  });
  it('lists sections from the instance tabs', () => {
    expect(sections(undefined).map((s) => s.id)).toEqual(['videos']);
    expect(
      sections([
        { name: 'playlists', data: 'p' },
        { name: 'shorts', data: 's' },
      ]).map((s) => s.id),
    ).toEqual(['videos', 'shorts', 'playlists']);
  });
});
