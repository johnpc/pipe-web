import { createContext, useContext } from 'react';
import type { PlayerController } from '../controller/controller';

export const PlayerContext = createContext<PlayerController | null>(null);

export function usePlayerController(): PlayerController {
  const c = useContext(PlayerContext);
  if (!c) throw new Error('usePlayer must be used inside PlayerProvider');
  return c;
}
