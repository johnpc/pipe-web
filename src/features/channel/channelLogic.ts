import type { ChannelResponse, ChannelTab } from '../../core/api/types';
import type { FollowedChannel } from '../../core/library/models';
import { toggleById } from '../../core/library/listOps';

export function followedFrom(c: ChannelResponse): FollowedChannel {
  return { id: c.id, name: c.name, thumbnail: c.avatarUrl ?? '' };
}

export function toggleFollow(list: FollowedChannel[], c: ChannelResponse): FollowedChannel[] {
  return toggleById(list, followedFrom(c), (f) => f.id);
}

export function isFollowing(list: FollowedChannel[], id: string): boolean {
  return list.some((f) => f.id === id);
}

export type ChannelSection = 'videos' | 'playlists' | 'shorts' | 'livestreams';

/** The tabs pipe shows: Videos always; Shorts / Live / Playlists when the instance lists them. */
export function sections(
  tabs: ChannelTab[] | undefined,
): { id: ChannelSection; label: string; data: string | null }[] {
  const find = (name: string): string | null => tabs?.find((t) => t.name === name)?.data ?? null;
  const out: { id: ChannelSection; label: string; data: string | null }[] = [
    { id: 'videos', label: 'Videos', data: null },
  ];
  if (find('shorts')) out.push({ id: 'shorts', label: 'Shorts', data: find('shorts') });
  if (find('livestreams')) out.push({ id: 'livestreams', label: 'Live', data: find('livestreams') });
  if (find('playlists')) out.push({ id: 'playlists', label: 'Playlists', data: find('playlists') });
  return out;
}
