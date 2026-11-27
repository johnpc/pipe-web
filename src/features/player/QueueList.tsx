import type { ReactNode } from 'react';
import { usePlayer } from '../../core/player/react/usePlayer';
import { IconButton } from '../../core/ui/Button';
import { Thumb } from '../../core/ui/Thumb';

/** The queue, current item included and highlighted: tap to jump, arrows to reorder, trash to remove. */
export function QueueList(): ReactNode {
  const { controller, snapshot } = usePlayer();
  const { items, index } = snapshot.queue;
  if (items.length === 0) return null;
  return (
    <section aria-label="Queue" data-testid="queue">
      <h3 className="px-1 pb-2 text-sm font-semibold text-muted">Queue · {items.length}</h3>
      <ol className="flex flex-col gap-1">
        {items.map((item, i) => (
          <li
            key={item.videoId}
            className={`flex items-center gap-2 rounded-xl px-1 ${i === index ? 'bg-surface-2 ring-1 ring-accent/40' : 'hover:bg-surface-2'}`}
            data-testid="queue-row"
            aria-current={i === index ? 'true' : undefined}
          >
            <button
              type="button"
              className="flex min-w-0 flex-1 items-center gap-3 py-1.5 text-left"
              onClick={() => controller.jumpTo(i)}
            >
              <Thumb src={item.thumbnail} className="w-16" eager />
              <span className="min-w-0">
                <span className="line-clamp-2 text-sm font-medium">{item.title}</span>
                <span className="block truncate text-xs text-muted">{item.artist}</span>
              </span>
            </button>
            <IconButton
              icon="chevronDown"
              label={`Move ${item.title} down`}
              size={18}
              className="rotate-180"
              onClick={() => controller.move(i, i - 1)}
              disabled={i === 0}
            />
            <IconButton
              icon="chevronDown"
              label={`Move ${item.title} up`}
              size={18}
              onClick={() => controller.move(i, i + 1)}
              disabled={i === items.length - 1}
            />
            <IconButton
              icon="trash"
              label={`Remove ${item.title}`}
              size={18}
              onClick={() => controller.removeAt(i)}
            />
          </li>
        ))}
      </ol>
    </section>
  );
}
