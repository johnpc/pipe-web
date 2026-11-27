// Pure search helpers (pipe's SearchLogic): channel chips from trending uploaders,
// history maintenance, and splitting results by kind.
import type { RelatedStream, SearchItem } from '../../core/api/types';
import { channelIdFrom } from '../../core/api/ids';
import { upsertFront } from '../../core/library/listOps';

export interface ChannelChip {
  /** Channel id when the instance gave one; null means "search for the name" instead. */
  id: string | null;
  name: string;
}

/** Suggested channels for the empty search screen: the instance's trending uploaders, never a hardcoded list. */
export function trendingChips(trending: RelatedStream[], limit = 8): ChannelChip[] {
  const out: ChannelChip[] = [];
  for (const s of trending) {
    const name = s.uploaderName ?? '';
    if (!name || out.some((c) => c.name === name)) continue;
    out.push({ id: channelIdFrom(s.uploaderUrl), name });
    if (out.length === limit) break;
  }
  return out;
}

export function recordSearch(history: string[], query: string): string[] {
  const q = query.trim();
  return q === '' ? history : upsertFront(history, q, (s) => s.toLowerCase(), 20);
}

type OfKind<K extends SearchItem['type']> = Extract<SearchItem, { type: K }>;

export interface SplitResults {
  streams: OfKind<'stream'>[];
  channels: OfKind<'channel'>[];
  playlists: OfKind<'playlist'>[];
}

function ofKind<K extends SearchItem['type']>(items: SearchItem[], kind: K): OfKind<K>[] {
  return items.filter((i): i is OfKind<K> => i.type === kind);
}

/** Streams without a title are malformed rows Piped sometimes emits; they are dropped. */
export function splitResults(items: SearchItem[]): SplitResults {
  return {
    streams: ofKind(items, 'stream').filter((i) => typeof i.title === 'string'),
    channels: ofKind(items, 'channel'),
    playlists: ofKind(items, 'playlist'),
  };
}
