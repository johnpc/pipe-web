import { useEffect } from 'react';
import { usePlayerController } from '../../core/player/react/playerContext';
import { useSettings } from '../../core/settings/useSettings';
import { handleShortcut, isTypingTarget } from './shortcuts';
import { toggleSurfaceFullscreen } from './useFullscreen';

/** Shortcuts that act on the view rather than the player: f full screen, c captions. */
export function handleViewShortcut(key: string, toggleCaptions: () => void): boolean {
  if (key === 'f') toggleSurfaceFullscreen();
  else if (key === 'c') toggleCaptions();
  else return false;
  return true;
}

export function useKeyboardShortcuts(): void {
  const controller = usePlayerController();
  const { settings, update } = useSettings();
  useEffect(() => {
    const toggleCaptions = (): void => update({ captionsOn: !settings.captionsOn });
    const onKey = (e: KeyboardEvent): void => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return;
      if (controller.state.get().queue.index < 0) return;
      if (handleShortcut(e.key, controller) || handleViewShortcut(e.key, toggleCaptions)) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return (): void => window.removeEventListener('keydown', onKey);
  }, [controller, settings.captionsOn, update]);
}
