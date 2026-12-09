import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useLibrary } from '../../core/library/libraryContext';
import { usePlayerController } from '../../core/player/react/playerContext';
import { useStore } from '../../core/store/useStore';
import { Button } from '../../core/ui/Button';
import { PageHeader } from '../../core/ui/PageHeader';
import { EmptyState } from '../../core/ui/States';
import { Thumb } from '../../core/ui/Thumb';
import { VideoList } from '../../core/ui/VideoList';

/** Save for later + saved playlists. */
export function SavedScreen(): ReactNode {
  const { saved, playlists } = useLibrary();
  const items = useStore(saved);
  const lists = useStore(playlists);
  const controller = usePlayerController();
  return (
    <>
      <PageHeader title="Saved" top>
        {items.length > 0 ? (
          <Button variant="primary" icon="play" onClick={() => controller.playNow(items)}>
            Play all
          </Button>
        ) : null}
      </PageHeader>
      {lists.length > 0 ? (
        <section className="px-4 pt-3" aria-label="Saved playlists">
          <h2 className="pb-2 text-sm font-semibold text-muted">Playlists</h2>
          <ul className="flex gap-3 overflow-x-auto pb-3">
            {lists.map((p) => (
              <li key={p.id} className="w-40 shrink-0">
                <Link to={`/playlist?list=${p.id}`} className="block">
                  <Thumb src={p.thumbnail} eager />
                  <span className="mt-1 line-clamp-2 text-xs font-medium">{p.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {items.length === 0 && lists.length === 0 ? (
        <EmptyState
          icon="saved"
          title="Nothing saved yet"
          body="Use “Save for later” on any video, or save a playlist, and it will wait for you here."
        />
      ) : (
        <VideoList items={items} playOnTap label="Saved videos" />
      )}
    </>
  );
}
