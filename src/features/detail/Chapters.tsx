import type { ReactNode } from 'react';
import type { Chapter } from '../../core/api/types';
import { formatTime } from '../../core/format/time';
import type { MediaItem } from '../../core/library/models';
import type { PlayerController } from '../../core/player/controller/controller';
import { usePlayer } from '../../core/player/react/usePlayer';
import { currentChapter } from './detailLogic';

/** Seeks if this item is playing, else starts it and seeks once the load is underway. */
function jumpTo(controller: PlayerController, item: MediaItem, isCurrent: boolean, start: number): void {
  if (isCurrent) {
    controller.seek(start);
    return;
  }
  controller.playNow([item]);
  window.setTimeout(() => controller.seek(start), 0);
}

function ChapterRow({
  chapter,
  active,
  onPick,
}: {
  chapter: Chapter;
  active: boolean;
  onPick: () => void;
}): ReactNode {
  return (
    <li>
      <button
        type="button"
        aria-current={active ? 'true' : undefined}
        className={`flex w-full items-center gap-3 min-h-11 rounded-lg px-2 py-2.5 text-left text-sm hover:bg-surface-2 ${active ? 'text-accent' : ''}`}
        onClick={onPick}
      >
        <span className="w-12 shrink-0 text-xs text-muted tabular-nums">{formatTime(chapter.start)}</span>
        <span className="line-clamp-1">{chapter.title}</span>
      </button>
    </li>
  );
}

/** Chapter list; tapping seeks if this item is playing, else starts it there. */
export function Chapters({ chapters, item }: { chapters: Chapter[]; item: MediaItem }): ReactNode {
  const { controller, snapshot, item: playing } = usePlayer();
  if (chapters.length === 0) return null;
  const isCurrent = playing?.videoId === item.videoId;
  const active = isCurrent ? currentChapter(chapters, snapshot.currentTime) : null;
  return (
    <section aria-label="Chapters" data-testid="chapters">
      <h3 className="pb-1 text-sm font-semibold text-muted">Chapters</h3>
      <ol className="flex flex-col">
        {chapters.map((c) => (
          <ChapterRow
            key={c.start}
            chapter={c}
            active={active?.start === c.start}
            onPick={() => jumpTo(controller, item, isCurrent, c.start)}
          />
        ))}
      </ol>
    </section>
  );
}
