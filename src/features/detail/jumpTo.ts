import type { MediaItem } from '../../core/library/models';
import type { PlayerController } from '../../core/player/controller/controller';

/**
 * Chapters and transcript cues share one rule: seek if `item` is the one playing,
 * else start it and seek once the load is underway.
 */
export function jumpTo(
  controller: PlayerController,
  item: MediaItem,
  isCurrent: boolean,
  start: number,
): void {
  if (isCurrent) {
    controller.seek(start);
    return;
  }
  controller.playNow([item]);
  window.setTimeout(() => controller.seek(start), 0);
}
