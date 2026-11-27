import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { useLibrary } from '../../core/library/libraryContext';
import { useSettings } from '../../core/settings/useSettings';
import { useStore } from '../../core/store/useStore';
import { Button } from '../../core/ui/Button';
import { PageHeader } from '../../core/ui/PageHeader';
import { EmptyState, ErrorState, Skeleton } from '../../core/ui/States';
import { VideoList } from '../../core/ui/VideoList';
import { RequireInstance } from '../instance/RequireInstance';
import { ContinueListening } from './ContinueListening';
import { FEED_SORTS, arrangeFeed, splitLive, type FeedSort } from './feedLogic';
import { TrendingSection } from './TrendingSection';
import { useFeed } from './useFeed';

function FeedBody(): ReactNode {
  const { settings, update } = useSettings();
  const [sort, setSort] = useState<FeedSort>('newest');
  const positions = useStore(useLibrary().positions);
  const feed = useFeed();
  const arranged = arrangeFeed(feed.items, sort, settings.hideWatched, positions);
  const { live, uploads } = splitLive(arranged);
  return (
    <>
      <PageHeader title="Feed">
        {feed.followingCount > 0 ? (
          <>
            <select
              aria-label="Sort feed"
              className="rounded-full border border-line bg-surface px-3 py-1.5 text-sm"
              value={sort}
              onChange={(e) => setSort(e.target.value as FeedSort)}
            >
              {FEED_SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <Button
              variant={settings.hideWatched ? 'primary' : 'secondary'}
              aria-pressed={settings.hideWatched}
              onClick={() => update({ hideWatched: !settings.hideWatched })}
            >
              Hide watched
            </Button>
          </>
        ) : null}
      </PageHeader>
      <ContinueListening />
      {feed.followingCount === 0 ? (
        <EmptyState
          icon="following"
          title="Follow channels to build your feed"
          body="Search for a channel and tap Follow. Their latest uploads will appear here, newest first."
          action={
            <Link to="/search" className="text-sm font-medium text-accent">
              Go to Search
            </Link>
          }
        />
      ) : feed.loading ? (
        <Skeleton />
      ) : feed.allFailed ? (
        <ErrorState message="Couldn't load your feed from this instance." onRetry={feed.refetch} />
      ) : (
        <>
          {live.length > 0 ? (
            <h2 className="px-4 pt-3 pb-1 text-sm font-semibold text-muted">Live &amp; upcoming</h2>
          ) : null}
          {live.length > 0 ? <VideoList items={live} playOnTap label="Live and upcoming" /> : null}
          {live.length > 0 ? (
            <h2 className="px-4 pt-3 pb-1 text-sm font-semibold text-muted">Uploads</h2>
          ) : null}
          <VideoList items={uploads} playOnTap label="Feed" />
        </>
      )}
      <TrendingSection />
    </>
  );
}

export function FeedScreen(): ReactNode {
  return (
    <RequireInstance>
      <FeedBody />
    </RequireInstance>
  );
}
