import type { ReactNode } from 'react';
import { useLibrary } from '../../core/library/libraryContext';
import { useStore } from '../../core/store/useStore';
import { Thumb } from '../../core/ui/Thumb';
import { useRowActions } from '../../core/ui/useRowActions';
import { continueListening } from './continueLogic';

/** Horizontal shelf of items with a resume point. */
export function ContinueListening(): ReactNode {
  const lib = useLibrary();
  const recents = useStore(lib.recents);
  const positions = useStore(lib.positions);
  const actions = useRowActions();
  const items = continueListening(recents, positions);
  if (items.length === 0) return null;
  return (
    <section className="pt-3" aria-label="Continue listening" data-testid="continue-listening">
      <h2 className="px-4 pb-2 text-sm font-semibold text-muted">Continue listening</h2>
      <ul className="flex gap-3 overflow-x-auto px-4 pb-3">
        {items.map((item) => {
          const p = positions[item.videoId];
          return (
            <li key={item.videoId} className="w-44 shrink-0">
              <button type="button" className="w-full text-left" onClick={() => actions.play(item)}>
                <Thumb
                  src={item.thumbnail}
                  eager
                  duration={item.duration}
                  progress={p ? p.seconds / Math.max(1, p.duration) : 0}
                />
                <span className="mt-1 line-clamp-2 text-xs font-medium">{item.title}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
