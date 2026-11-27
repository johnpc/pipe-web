import { useState, type ReactNode } from 'react';
import type { MediaItem } from '../library/models';
import { IconButton } from './Button';
import { Icon, type IconName } from './Icon';
import { Sheet } from './Sheet';
import { useRowActions } from './useRowActions';

export interface RowMenuEntry {
  icon: IconName;
  /** Also the item's accessible name, so screens can name it precisely ("Remove X from history"). */
  label: string;
  onPick: () => void;
}

/** The "…" menu on a media row. Opens a sheet so it works identically for touch, mouse and keyboard. */
export function RowMenu({ item, extra = [] }: { item: MediaItem; extra?: RowMenuEntry[] }): ReactNode {
  const [open, setOpen] = useState(false);
  const actions = useRowActions();
  const saved = actions.isSaved(item.videoId);
  const entries: RowMenuEntry[] = [
    { icon: 'play', label: 'Play', onPick: () => actions.play(item) },
    { icon: 'next', label: 'Play next', onPick: () => actions.playNext(item) },
    { icon: 'queue', label: 'Add to queue', onPick: () => actions.enqueue(item) },
    {
      icon: 'saved',
      label: saved ? 'Remove from Saved' : 'Save for later',
      onPick: () => actions.toggleSaved(item),
    },
    ...extra,
  ];
  return (
    <>
      <IconButton
        icon="more"
        filled
        size={22}
        className="text-fg"
        label={`More actions for ${item.title}`}
        onClick={() => setOpen(true)}
      />
      <Sheet open={open} onClose={() => setOpen(false)} title={item.title} testId="row-menu">
        <ul className="pb-2">
          {entries.map((e) => (
            <li key={e.label}>
              <button
                type="button"
                className="flex min-h-11 w-full items-center gap-3 px-5 py-3 text-left text-sm hover:bg-surface-2"
                onClick={() => {
                  e.onPick();
                  setOpen(false);
                }}
              >
                <Icon name={e.icon} size={18} />
                {e.label}
              </button>
            </li>
          ))}
        </ul>
      </Sheet>
    </>
  );
}
