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

export interface SectionEntry {
  id: ChannelSection;
  label: string;
  /** The Piped tab token; null for the main Videos list (served with the channel). */
  data: string | null;
}

const OPTIONAL_SECTIONS: { id: ChannelSection; label: string }[] = [
  { id: 'shorts', label: 'Shorts' },
  { id: 'livestreams', label: 'Live' },
  { id: 'playlists', label: 'Playlists' },
];

function tabToken(tabs: ChannelTab[] | undefined, name: string): string | null {
  return tabs?.find((t) => t.name === name)?.data || null;
}

/** The tabs pipe shows: Videos always; Shorts / Live / Playlists when the instance lists them. */
export function sections(tabs: ChannelTab[] | undefined): SectionEntry[] {
  const extra = OPTIONAL_SECTIONS.flatMap((s) => {
    const data = tabToken(tabs, s.id);
    return data ? [{ ...s, data }] : [];
  });
  return [{ id: 'videos', label: 'Videos', data: null }, ...extra];
}
