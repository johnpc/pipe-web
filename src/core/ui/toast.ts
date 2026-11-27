// @stateMachine('Toast')
// One transient message at a time: hidden, or shown with an id so a late
// dismiss for an older toast never hides a newer one (pipe's ToastState).
import { memoryStore, type Store } from '../store/store';

export type ToastState = { kind: 'hidden' } | { kind: 'shown'; id: number; message: string };

export const TOAST_HIDDEN: ToastState = { kind: 'hidden' };
export const TOAST_MS = 2500;

export function show(_prev: ToastState, message: string, id: number): ToastState {
  return { kind: 'shown', id, message };
}

export function dismiss(prev: ToastState, id: number): ToastState {
  return prev.kind === 'shown' && prev.id === id ? TOAST_HIDDEN : prev;
}

export interface Toasts {
  state: Store<ToastState>;
  show(message: string): number;
  dismiss(id: number): void;
}

export function createToasts(): Toasts {
  const state = memoryStore<ToastState>(TOAST_HIDDEN);
  let seq = 0;
  return {
    state,
    show(message): number {
      seq += 1;
      state.set((p) => show(p, message, seq));
      return seq;
    },
    dismiss: (id): void => state.set((p) => dismiss(p, id)),
  };
}

/** The app-wide toaster; tests may create their own with createToasts(). */
export const toasts = createToasts();
