import type { ReactNode } from 'react';
import { useStore } from '../../core/store/useStore';
import { IconButton } from '../../core/ui/Button';
import { NowPlayingBody } from './NowPlayingBody';
import { playerSheet } from './playerUi';
import { Sheet } from '../../core/ui/Sheet';

/** Phone/tablet full-screen player, expanded from the mini bar. */
export function FullPlayerSheet(): ReactNode {
  const state = useStore(playerSheet);
  const close = (): void => playerSheet.set('collapsed');
  return (
    <Sheet open={state === 'expanded'} onClose={close} size="full" testId="full-player">
      <div className="flex items-center px-2" style={{ paddingTop: 'var(--safe-top)' }}>
        <IconButton icon="chevronDown" label="Collapse player" onClick={close} />
        <span className="flex-1 text-center text-sm font-semibold text-muted">Now Playing</span>
        <span className="w-11" />
      </div>
      <div className="mx-auto my-auto w-full max-w-xl" style={{ paddingBottom: 'var(--safe-bottom)' }}>
        <NowPlayingBody onNavigate={close} />
      </div>
    </Sheet>
  );
}
