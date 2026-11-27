// @stateMachine('Layout')
// One of three layouts, decided by viewport width alone: phone (tab bar + mini
// player sheet), tablet (sidebar), desktop (sidebar + permanent Now Playing column).
export type Layout = 'phone' | 'tablet' | 'desktop';

export const TABLET_MIN = 768;
export const DESKTOP_MIN = 1280;

export function layoutFor(width: number): Layout {
  if (width >= DESKTOP_MIN) return 'desktop';
  return width >= TABLET_MIN ? 'tablet' : 'phone';
}

export function layoutFrom(wide: boolean, desktop: boolean): Layout {
  if (desktop) return 'desktop';
  return wide ? 'tablet' : 'phone';
}
