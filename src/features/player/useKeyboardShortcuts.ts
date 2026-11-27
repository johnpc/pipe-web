import { useEffect } from 'react';
import { usePlayerController } from '../../core/player/react/playerContext';
import { handleShortcut, isTypingTarget } from './shortcuts';

export function useKeyboardShortcuts(): void {
  const controller = usePlayerController();
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return;
      if (controller.state.get().queue.index < 0) return;
      if (handleShortcut(e.key, controller)) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return (): void => window.removeEventListener('keydown', onKey);
  }, [controller]);
}
