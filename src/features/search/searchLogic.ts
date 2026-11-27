// Pure search helpers (pipe's SearchLogic): channel chips from trending uploaders,
// history maintenance, and splitting results by kind.
import type { RelatedStream, SearchItem } from '../../core/api/types';
import { channelIdFrom } from '../../core/api/ids';
import { upsertFront } from '../../core/library/listOps';

export interface ChannelChip {
  id: string;
  name: string;
}

/** Suggested channels for the empty search screen: the instance's trending uploaders, never a hardcoded list. */
export function trendingChips(trending: RelatedStream[], limit = 8): ChannelChip[] {
  const out: ChannelChip[] = [];
  for (const s of trending) {
    const id = channelIdFrom(s.uploaderUrl);
    const name = s.uploaderName ?? '';
    if (!id || !name || out.some((c) => c.id === id)) continue;
    out.push({ id, name });
    if (out.length === limit) break;
  }
  return out;
}

export function recordSearch(history: string[], query: string): string[] {
  const q = query.trim();
  return q === '' ? history : upsertFront(history, q, (s) => s.toLowerCase(), 20);
}

export interface SplitResults {
  streams: Extract<SearchItem, { type: 'stream' }>[];
  channels: Extract<SearchItem, { type: 'channel' }>[];
  playlists: Extract<SearchItem, { type: 'playlist' }>[];
}

export function splitResults(items: SearchItem[]): SplitResults {
  return {
    streams: items.filter(
      (i): i is Extract<SearchItem, { type: 'stream' }> => i.type === 'stream' && typeof i.title === 'string',
    ),
    channels: items.filter((i): i is Extract<SearchItem, { type: 'channel' }> => i.type === 'channel'),
    playlists: items.filter((i): i is Extract<SearchItem, { type: 'playlist' }> => i.type === 'playlist'),
  };
}
