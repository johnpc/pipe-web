import { describe, expect, it } from 'vitest';
import { TOAST_HIDDEN, createToasts, dismiss, show } from './toast';

describe('toast', () => {
  it('shows and dismisses by id', () => {
    const shown = show(TOAST_HIDDEN, 'hi', 1);
    expect(shown).toEqual({ kind: 'shown', id: 1, message: 'hi' });
    expect(dismiss(shown, 2)).toBe(shown);
    expect(dismiss(shown, 1)).toBe(TOAST_HIDDEN);
    expect(dismiss(TOAST_HIDDEN, 1)).toBe(TOAST_HIDDEN);
  });
  it('a newer toast survives the older one being dismissed', () => {
    const t = createToasts();
    const a = t.show('a');
    const b = t.show('b');
    t.dismiss(a);
    expect(t.state.get()).toEqual({ kind: 'shown', id: b, message: 'b' });
    t.dismiss(b);
    expect(t.state.get()).toBe(TOAST_HIDDEN);
  });
});
