import type { ReactNode } from 'react';
import { useLibrary } from '../../core/library/libraryContext';
import { removeById } from '../../core/library/listOps';
import { useStore } from '../../core/store/useStore';
import { Button } from '../../core/ui/Button';
import { PageHeader } from '../../core/ui/PageHeader';
import { EmptyState } from '../../core/ui/States';
import { EAGER_ROWS } from '../../core/ui/VideoList';
import { VideoRow } from '../../core/ui/VideoRow';

/** Watch history, newest first, with per-item removal (in the row menu) and a clear-all. */
export function RecentsScreen(): ReactNode {
  const { recents } = useLibrary();
  const items = useStore(recents);
  return (
    <>
      <PageHeader title="Recents" top>
        {items.length > 0 ? (
          <Button variant="ghost" onClick={() => recents.set([])}>
            Clear
          </Button>
        ) : null}
      </PageHeader>
      {items.length === 0 ? (
        <EmptyState
          icon="history"
          title="No watch history"
          body="Anything you play shows up here so you can pick it back up."
        />
      ) : (
        <ul className="flex flex-col gap-1 px-2 pb-4" aria-label="Watch history">
          {items.map((item, index) => (
            <VideoRow
              key={item.videoId}
              item={item}
              playOnTap
              eager={index < EAGER_ROWS}
              menu={[
                {
                  icon: 'trash',
                  label: `Remove ${item.title} from history`,
                  onPick: () => recents.set((l) => removeById(l, item.videoId, (r) => r.videoId)),
                },
              ]}
            />
          ))}
        </ul>
      )}
    </>
  );
}
