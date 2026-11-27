import { useState, type ReactNode } from 'react';
import { useTrending } from '../../core/api/queries';
import { describeError } from '../../core/api/client';
import { mediaItemFrom } from '../../core/library/models';
import { Button } from '../../core/ui/Button';
import { ErrorState, Skeleton } from '../../core/ui/States';
import { VideoList } from '../../core/ui/VideoList';

/** Trending for the instance's region, collapsed under the feed. */
export function TrendingSection(): ReactNode {
  const [open, setOpen] = useState(true);
  const trending = useTrending();
  return (
    <section className="border-t border-line pt-2" aria-label="Trending" data-testid="trending">
      <div className="flex items-center justify-between px-4 py-1">
        <h2 className="text-sm font-semibold text-muted">Trending</h2>
        <Button variant="ghost" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? 'Hide' : 'Show'}
        </Button>
      </div>
      {!open ? null : trending.isPending ? (
        <Skeleton rows={3} />
      ) : trending.isError ? (
        <ErrorState message={describeError(trending.error)} onRetry={() => void trending.refetch()} />
      ) : (
        <VideoList items={trending.data.map(mediaItemFrom)} playOnTap label="Trending videos" />
      )}
    </section>
  );
}
