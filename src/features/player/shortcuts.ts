import type { PlayerController } from '../../core/player/controller/controller';

/** Keyboard shortcuts (desktop): space/k play-pause, j/l ±10 s, arrows ±5 s, n/p next/previous, m mute. */
export function handleShortcut(key: string, c: PlayerController): boolean {
  switch (key) {
    case ' ':
    case 'k':
      c.togglePlayPause();
      return true;
    case 'j':
      c.skip(-10);
      return true;
    case 'l':
      c.skip(10);
      return true;
    case 'ArrowLeft':
      c.skip(-5);
      return true;
    case 'ArrowRight':
      c.skip(5);
      return true;
    case 'n':
      c.next();
      return true;
    case 'p':
      c.previous();
      return true;
    case 'm':
      c.setMuted(!c.state.get().muted);
      return true;
    default:
      return false;
  }
}

export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName);
}
