import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { HOLD_MS, PRIMARY_ROUTE, instanceRoute } from '../../core/api/instanceRoute';
import { renderApp } from '../../test/render';
import { FallbackInstanceSection } from './FallbackInstanceSection';

describe('FallbackInstanceSection', () => {
  afterEach(() => instanceRoute.set(PRIMARY_ROUTE));

  it('saves a normalised fallback URL and clears it', async () => {
    const { settings } = renderApp(<FallbackInstanceSection />);
    expect(screen.getByText('No fallback instance.')).toBeInTheDocument();
    const save = screen.getByRole('button', { name: 'Save' });
    const clear = screen.getByRole('button', { name: 'Clear' });
    expect(save).toBeDisabled();
    expect(clear).toBeDisabled();
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Fallback instance URL' }),
      'backup.example.org/',
    );
    expect(save).toBeEnabled();
    await userEvent.click(save);
    expect(settings.get().fallbackInstance).toBe('https://backup.example.org');
    expect(screen.getByRole('textbox', { name: 'Fallback instance URL' })).toHaveValue(
      'https://backup.example.org',
    );
    expect(save).toBeDisabled();
    expect(screen.queryByText('No fallback instance.')).toBeNull();
    await userEvent.click(clear);
    expect(settings.get().fallbackInstance).toBe('');
    expect(screen.getByText('No fallback instance.')).toBeInTheDocument();
  });
  it('says when requests are going to the fallback', () => {
    renderApp(<FallbackInstanceSection />, { settings: { fallbackInstance: 'https://b' } });
    expect(screen.queryByTestId('fallback-route')).toBeNull();
    act(() => instanceRoute.set({ kind: 'fallback', until: Date.now() + HOLD_MS }));
    expect(screen.getByTestId('fallback-route')).toHaveTextContent('Using fallback instance');
    act(() => instanceRoute.set({ kind: 'fallback', until: Date.now() - 1 }));
    expect(screen.queryByTestId('fallback-route')).toBeNull();
  });
});
