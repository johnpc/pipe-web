import type { ReactNode } from 'react';
import type { Chapter } from '../../core/api/types';
import { formatTime } from '../../core/format/time';
import type { MediaItem } from '../../core/library/models';
import { usePlayer } from '../../core/player/react/usePlayer';
import { currentChapter } from './detailLogic';

/** Chapter list; tapping seeks if this item is playing, else starts it there. */
export function Chapters({ chapters, item }: { chapters: Chapter[]; item: MediaItem }): ReactNode {
  const { controller, snapshot, item: playing } = usePlayer();
  if (chapters.length === 0) return null;
  const isCurrent = playing?.videoId === item.videoId;
  const active = isCurrent ? currentChapter(chapters, snapshot.currentTime) : null;
  const jump = (c: Chapter): void => {
    if (isCurrent) controller.seek(c.start);
    else {
      controller.playNow([item]);
      window.setTimeout(() => controller.seek(c.start), 0);
    }
  };
  return (
    <section aria-label="Chapters" data-testid="chapters">
      <h3 className="pb-1 text-sm font-semibold text-muted">Chapters</h3>
      <ol className="flex flex-col">
        {chapters.map((c) => (
          <li key={c.start}>
            <button
              type="button"
              aria-current={active?.start === c.start ? 'true' : undefined}
              className={`flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-surface-2 ${active?.start === c.start ? 'text-accent' : ''}`}
              onClick={() => jump(c)}
            >
              <span className="w-12 shrink-0 text-xs text-muted tabular-nums">{formatTime(c.start)}</span>
              <span className="line-clamp-1">{c.title}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
