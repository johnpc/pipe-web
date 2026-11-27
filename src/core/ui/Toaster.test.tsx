import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createToasts } from './toast';
import { Toaster } from './Toaster';

describe('Toaster', () => {
  it('shows the latest toast and hides it after a moment', () => {
    vi.useFakeTimers();
    const source = createToasts();
    render(<Toaster source={source} />);
    expect(screen.queryByRole('status')).toBeNull();
    act(() => void source.show('Added to queue'));
    expect(screen.getByRole('status')).toHaveTextContent('Added to queue');
    act(() => void source.show('Saved'));
    act(() => vi.advanceTimersByTime(2500));
    expect(screen.queryByRole('status')).toBeNull();
    vi.useRealTimers();
  });
});
