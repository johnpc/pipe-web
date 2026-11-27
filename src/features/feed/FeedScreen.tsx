import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { useLibrary } from '../../core/library/libraryContext';
import { useSettings } from '../../core/settings/useSettings';
import { useStore } from '../../core/store/useStore';
import { PageHeader } from '../../core/ui/PageHeader';
import { EmptyState, ErrorState, Skeleton } from '../../core/ui/States';
import { RequireInstance } from '../instance/RequireInstance';
import { ContinueListening } from './ContinueListening';
import { FeedControls } from './FeedControls';
import { FeedLists } from './FeedLists';
import { arrangeFeed, type FeedSort } from './feedLogic';
import { TrendingSection } from './TrendingSection';
import { useFeed, type FeedData } from './useFeed';

function FeedOutcome({ feed, sort }: { feed: FeedData; sort: FeedSort }): ReactNode {
  const { settings } = useSettings();
  const positions = useStore(useLibrary().positions);
  if (feed.followingCount === 0)
    return (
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
    );
  if (feed.loading) return <Skeleton />;
  if (feed.allFailed)
    return <ErrorState message="Couldn't load your feed from this instance." onRetry={feed.refetch} />;
  return <FeedLists items={arrangeFeed(feed.items, sort, settings.hideWatched, positions)} />;
}

function FeedBody(): ReactNode {
  const [sort, setSort] = useState<FeedSort>('newest');
  const feed = useFeed();
  return (
    <>
      <PageHeader title="Feed" top>
        {feed.followingCount > 0 ? <FeedControls sort={sort} onSort={setSort} /> : null}
      </PageHeader>
      <ContinueListening />
      <FeedOutcome feed={feed} sort={sort} />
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
