import type { ReactNode } from 'react';
import type { ChannelResponse } from '../../core/api/types';
import { compactCount } from '../../core/format/time';
import { useLibrary } from '../../core/library/libraryContext';
import { useStore } from '../../core/store/useStore';
import { Button } from '../../core/ui/Button';
import { Thumb } from '../../core/ui/Thumb';
import { ChannelDescription } from './ChannelDescription';
import { isFollowing, toggleFollow } from './channelLogic';

/** Banner, avatar, name, subscriber count, Follow toggle and description. */
export function ChannelHeader({ channel: c }: { channel: ChannelResponse }): ReactNode {
  const { following } = useLibrary();
  const isFollowed = isFollowing(useStore(following), c.id);
  return (
    <>
      {c.bannerUrl ? (
        <img src={c.bannerUrl} alt="" loading="eager" className="h-28 w-full object-cover sm:h-40" />
      ) : null}
      <div className="flex items-center gap-4 px-4 py-4">
        <Thumb src={c.avatarUrl ?? ''} round eager className="w-16" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-bold">{c.name}</h2>
          {c.subscriberCount !== undefined && c.subscriberCount >= 0 ? (
            <p className="text-xs text-muted">{compactCount(c.subscriberCount)} subscribers</p>
          ) : null}
        </div>
        <Button
          variant={isFollowed ? 'secondary' : 'primary'}
          aria-pressed={isFollowed}
          data-testid="follow-button"
          onClick={() => following.set((l) => toggleFollow(l, c))}
        >
          {isFollowed ? 'Following' : 'Follow'}
        </Button>
      </div>
      {c.description ? <ChannelDescription text={c.description} /> : null}
    </>
  );
}
