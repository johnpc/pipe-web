import { useState, type ReactNode } from 'react';
import { useComments } from '../../core/api/queries';
import { compactCount } from '../../core/format/time';
import { Button } from '../../core/ui/Button';
import { RichText } from '../../core/ui/RichText';
import { Thumb } from '../../core/ui/Thumb';

export function Comments({ videoId }: { videoId: string }): ReactNode {
  const [open, setOpen] = useState(false);
  const comments = useComments(open ? videoId : null);
  return (
    <section aria-label="Comments" data-testid="comments">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-muted">Comments</h3>
        <Button variant="ghost" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? 'Hide' : 'Show'}
        </Button>
      </div>
      {!open ? null : comments.isPending ? (
        <p className="py-3 text-sm text-muted">Loading comments…</p>
      ) : comments.isError || comments.data.disabled ? (
        <p className="py-3 text-sm text-muted">Comments are turned off for this video.</p>
      ) : (
        <ul className="flex flex-col gap-4 pt-2">
          {comments.data.comments.map((c) => (
            <li key={c.commentId} className="flex gap-3">
              <Thumb src={c.thumbnail ?? ''} round className="w-9" />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted">
                  <span className="font-medium text-fg">{c.author}</span>
                  {c.pinned ? ' · Pinned' : ''}
                  {c.commentedTime ? ` · ${c.commentedTime}` : ''}
                </p>
                <RichText html={c.commentText} />
                {c.likeCount ? (
                  <p className="pt-1 text-xs text-muted">♥ {compactCount(c.likeCount)}</p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
