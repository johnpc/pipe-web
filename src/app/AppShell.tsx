import type { ReactNode } from 'react';
import { Outlet } from 'react-router';
import { useLayout } from '../core/ui/useMediaQuery';
import { Toaster } from '../core/ui/Toaster';
import { MiniPlayerBar } from '../features/player/MiniPlayerBar';
import { NowPlayingColumn } from '../features/player/NowPlayingColumn';
import { FullPlayerSheet } from '../features/player/FullPlayerSheet';
import { MediaMount } from '../features/player/MediaMount';
import { PlaybackErrorToast } from '../features/player/PlaybackErrorToast';
import { SponsorToast } from '../features/player/SponsorToast';
import { useKeyboardShortcuts } from '../features/player/useKeyboardShortcuts';
import { BottomTabBar } from './BottomTabBar';
import { Sidebar } from './Sidebar';

/**
 * Three layouts from one tree: phone = content + mini bar + tab bar; tablet = sidebar + content +
 * mini bar; desktop = sidebar + content + a persistent Now Playing column (the iPad layout).
 */
export function AppShell(): ReactNode {
  const layout = useLayout();
  const wide = layout !== 'phone';
  const desktop = layout === 'desktop';
  useKeyboardShortcuts();
  return (
    <div className="flex h-full" data-testid="app-root" data-layout={layout}>
      {wide ? <Sidebar /> : null}
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
        {desktop ? null : <MiniPlayerBar />}
        {wide ? null : <BottomTabBar />}
      </div>
      {desktop ? <NowPlayingColumn /> : null}
      <MediaMount />
      {desktop ? null : <FullPlayerSheet />}
      <SponsorToast />
      <PlaybackErrorToast />
      <Toaster />
    </div>
  );
}
