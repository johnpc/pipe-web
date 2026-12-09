import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { Icon } from '../core/ui/Icon';
import { youtubeRedirect } from './youtubeUrls';

/** A path that is neither ours nor YouTube's. */
function NotFound({ path }: { path: string }): ReactNode {
  return (
    <div className="flex flex-col items-center gap-3 p-10 text-center" data-testid="not-found">
      <Icon name="pipe" size={32} filled className="text-accent/60" />
      <p className="text-sm font-medium">There is nothing at {path}</p>
      <p className="text-xs text-muted">
        pipe answers to YouTube's own addresses: /watch?v=…, /shorts/…, /@channel, /playlist?list=…
      </p>
      <Link to="/" className="text-sm font-medium text-accent">
        Go to the feed
      </Link>
    </div>
  );
}

/** The catch-all route: a YouTube-shaped path is sent to the matching pipe page. */
export function YoutubeRedirect(): ReactNode {
  const { pathname, search } = useLocation();
  const to = youtubeRedirect(pathname, search);
  return to ? <Navigate to={to} replace /> : <NotFound path={pathname} />;
}
