import type { ReactNode } from 'react';
import { NowPlayingBody } from './NowPlayingBody';

/** Desktop: the player lives beside the content, always visible. */
export function NowPlayingColumn(): ReactNode {
  return (
    <aside
      className="w-[26rem] shrink-0 overflow-y-auto border-l border-line bg-surface"
      aria-label="Now playing"
      data-testid="now-playing-column"
    >
      <NowPlayingBody />
    </aside>
  );
}
