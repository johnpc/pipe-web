import type { ReactNode } from 'react';
import { Outlet } from 'react-router';
import { useIsDesktop, useIsWide } from '../core/ui/useMediaQuery';
import { MiniPlayerBar } from '../features/player/MiniPlayerBar';
import { NowPlayingColumn } from '../features/player/NowPlayingColumn';
import { FullPlayerSheet } from '../features/player/FullPlayerSheet';
import { MediaMount } from '../features/player/MediaMount';
import { SkipToast } from '../features/player/SkipToast';
import { useKeyboardShortcuts } from '../features/player/useKeyboardShortcuts';
import { BottomTabBar } from './BottomTabBar';
import { Sidebar } from './Sidebar';

/**
 * Three layouts from one tree: phone = content + mini bar + tab bar; tablet = sidebar + content +
 * mini bar; desktop = sidebar + content + a persistent Now Playing column (the iPad layout).
 */
export function AppShell(): ReactNode {
  const wide = useIsWide();
  const desktop = useIsDesktop();
  useKeyboardShortcuts();
  return (
    <div
      className="flex h-full"
      data-testid="app-root"
      data-layout={desktop ? 'desktop' : wide ? 'tablet' : 'phone'}
    >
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
      <SkipToast />
    </div>
  );
}
