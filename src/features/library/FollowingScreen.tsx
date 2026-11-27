import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useLibrary } from '../../core/library/libraryContext';
import { removeById } from '../../core/library/listOps';
import { useStore } from '../../core/store/useStore';
import { IconButton } from '../../core/ui/Button';
import { PageHeader } from '../../core/ui/PageHeader';
import { EmptyState } from '../../core/ui/States';
import { Thumb } from '../../core/ui/Thumb';
import { EAGER_ROWS } from '../../core/ui/VideoList';

/** Followed channels, alphabetical. */
export function FollowingScreen(): ReactNode {
  const { following } = useLibrary();
  const channels = [...useStore(following)].sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <PageHeader title="Following" top />
      {channels.length === 0 ? (
        <EmptyState
          icon="following"
          title="Not following anyone yet"
          body="Open a channel and tap Follow. Its uploads will build your Feed."
          action={
            <Link to="/search" className="text-sm font-medium text-accent">
              Find channels
            </Link>
          }
        />
      ) : (
        <ul className="flex flex-col gap-1 px-2 pb-4" aria-label="Followed channels">
          {channels.map((c, index) => (
            <li
              key={c.id}
              className="flex items-center gap-1 rounded-row px-2 hover:bg-surface-2"
              data-testid="following-row"
            >
              <Link to={`/channel/${c.id}`} className="flex min-w-0 flex-1 items-center gap-3 py-2">
                <Thumb src={c.thumbnail} round eager={index < EAGER_ROWS} className="w-12" />
                <span className="truncate text-sm font-medium">{c.name}</span>
              </Link>
              <IconButton
                icon="close"
                label={`Unfollow ${c.name}`}
                size={18}
                onClick={() => following.set((l) => removeById(l, c.id, (f) => f.id))}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
