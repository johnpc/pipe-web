import type { Position, RecentItem } from '../../core/library/models';

/** Recently started, not finished, with real progress — pipe's Continue Listening shelf. */
export function continueListening(
  recents: RecentItem[],
  positions: Record<string, Position>,
  limit = 10,
): RecentItem[] {
  return recents
    .filter((r) => {
      const p = positions[r.videoId];
      return p !== undefined && !p.completed && p.seconds > 30 && !r.isLive;
    })
    .slice(0, limit);
}
