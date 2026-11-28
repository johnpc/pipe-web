import { useEffect, useMemo, type ReactNode } from 'react';
import { instancesOf, pipedFailover } from '../../api/failover';
import { sponsorSegments } from '../../api/piped';
import { useLibrary } from '../../library/libraryContext';
import { useSettingsStore } from '../../settings/useSettings';
import { createPlayerController, type PlayerController } from '../controller/controller';
import { elementCanPlay } from '../engine/codecs';
import { createWebPlayerEngine } from '../engine/webPlayerEngine';
import type { PlayerEngine } from '../engine/PlayerEngine';
import { PlayerContext } from './playerContext';
import { useMediaSession } from './useMediaSession';

export interface PlayerProviderProps {
  children: ReactNode;
  engine?: PlayerEngine;
  controller?: PlayerController;
}

export function PlayerProvider({ children, engine, controller: given }: PlayerProviderProps): ReactNode {
  const library = useLibrary();
  const settings = useSettingsStore();
  // The controller reads settings lazily so a change of instance or SponsorBlock applies to the next load.
  const controller = useMemo(() => {
    if (given) return given;
    const eng = engine ?? createWebPlayerEngine();
    return createPlayerController({
      engine: eng,
      canPlay: elementCanPlay(eng.element),
      library,
      settings: () => settings.get(),
      resolve: (id) => pipedFailover.streams(instancesOf(settings.get()), id),
      sponsors: (id) => sponsorSegments(settings.get().sponsorBlockBase, id),
    });
  }, [given, engine, library, settings]);
  useEffect(() => controller.bind(), [controller]);
  useMediaSession(controller);
  return <PlayerContext.Provider value={controller}>{children}</PlayerContext.Provider>;
}
