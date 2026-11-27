import { useState, type ReactNode } from 'react';
import { useComments } from '../../core/api/queries';
import type { Comment } from '../../core/api/types';
import { compactCount } from '../../core/format/time';
import { Button } from '../../core/ui/Button';
import { RichText } from '../../core/ui/RichText';
import { Thumb } from '../../core/ui/Thumb';

function CommentItem({ c }: { c: Comment }): ReactNode {
  return (
    <li className="flex gap-3">
      <Thumb src={c.thumbnail ?? ''} round className="w-9" />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted">
          <span className="font-medium text-fg">{c.author}</span>
          {c.pinned ? ' · Pinned' : ''}
          {c.commentedTime ? ` · ${c.commentedTime}` : ''}
        </p>
        <RichText html={c.commentText} />
        {c.likeCount ? <p className="pt-1 text-xs text-muted">♥ {compactCount(c.likeCount)}</p> : null}
      </div>
    </li>
  );
}

/** Fetches once opened; a disabled thread and a failed fetch read the same to the user. */
function CommentThread({ videoId }: { videoId: string }): ReactNode {
  const comments = useComments(videoId);
  if (comments.isPending) return <p className="py-3 text-sm text-muted">Loading comments…</p>;
  if (comments.isError || comments.data.disabled)
    return <p className="py-3 text-sm text-muted">Comments are turned off for this video.</p>;
  return (
    <ul className="flex flex-col gap-4 pt-2">
      {comments.data.comments.map((c) => (
        <CommentItem key={c.commentId} c={c} />
      ))}
    </ul>
  );
}

export function Comments({ videoId }: { videoId: string }): ReactNode {
  const [open, setOpen] = useState(false);
  return (
    <section aria-label="Comments" data-testid="comments">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-muted">Comments</h3>
        <Button variant="ghost" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? 'Hide' : 'Show'}
        </Button>
      </div>
      {open ? <CommentThread videoId={videoId} /> : null}
    </section>
  );
}
