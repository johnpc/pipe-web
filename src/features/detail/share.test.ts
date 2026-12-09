import { describe, expect, it, vi } from 'vitest';
import { toasts } from '../../core/ui/toast';
import { shareUrl, shareVideo } from './share';

describe('share', () => {
  it('builds the page link', () => {
    expect(shareUrl('a b', 'https://pipe.example')).toBe('https://pipe.example/watch?v=a%20b');
  });
  it('prefers the native sheet, copies otherwise, and words failures', async () => {
    const share = vi.fn(async () => undefined);
    await shareVideo('T', 'u', { share });
    expect(share).toHaveBeenCalledWith({ title: 'T', url: 'u' });
    const copy = vi.fn(async () => undefined);
    await shareVideo('T', 'u', { copy, share: undefined });
    expect(copy).toHaveBeenCalledWith('u');
    expect(toasts.state.get()).toMatchObject({ kind: 'shown', message: 'Link copied' });
    await shareVideo('T', 'u', {
      share: async () => Promise.reject(Object.assign(new Error('x'), { name: 'AbortError' })),
    });
    expect(toasts.state.get()).toMatchObject({ message: 'Link copied' });
    await shareVideo('T', 'u', { share: async () => Promise.reject(new Error('nope')) });
    expect(toasts.state.get()).toMatchObject({ message: 'Couldn’t share this video' });
  });
});
