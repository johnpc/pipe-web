import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DEMO_INSTANCE } from '../../core/settings/settings';
import { renderApp } from '../../test/render';
import { RequireInstance } from './RequireInstance';

const ui = (
  <RequireInstance>
    <p>the screen</p>
  </RequireInstance>
);

describe('RequireInstance', () => {
  it('renders the children once an instance is configured', () => {
    renderApp(ui);
    expect(screen.getByText('the screen')).toBeInTheDocument();
    expect(screen.queryByTestId('instance-setup')).toBeNull();
  });
  it('asks for an instance first and accepts a typed URL', async () => {
    const { settings } = renderApp(ui, { settings: { instance: '' } });
    expect(screen.getByTestId('instance-setup')).toBeInTheDocument();
    const use = screen.getByRole('button', { name: 'Use this instance' });
    expect(use).toBeDisabled();
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Piped API URL' }),
      'https://pipedapi.example.org/{Enter}',
    );
    expect(settings.get().instance).toBe('https://pipedapi.example.org');
    expect(screen.getByText('the screen')).toBeInTheDocument();
  });
  it('offers the demo library', async () => {
    const { settings } = renderApp(ui, { settings: { instance: '' } });
    await userEvent.click(screen.getByRole('button', { name: 'Try the demo library' }));
    expect(settings.get().instance).toBe(DEMO_INSTANCE);
    expect(screen.getByText('the screen')).toBeInTheDocument();
  });
});
