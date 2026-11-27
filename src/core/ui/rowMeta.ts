import { formatPremiere, relativeDate } from '../format/time';
import { premiereOf, type MediaItem, type Position } from '../library/models';

/** 0..1 of the item watched; a completed item shows a full bar. */
export function rowProgress(pos: Position | undefined, duration: number): number {
  if (!pos || duration <= 0) return 0;
  return pos.completed ? 1 : pos.seconds / duration;
}

/** "Premieres Jan 1, 2099 · 8:00 PM" for a premiere, else the relative upload date. */
export function whenLabel(item: MediaItem): string {
  const premiere = premiereOf(item);
  if (premiere !== null) return `Premieres ${formatPremiere(premiere)}`;
  return relativeDate(item.uploaded, item.uploadedDate);
}
