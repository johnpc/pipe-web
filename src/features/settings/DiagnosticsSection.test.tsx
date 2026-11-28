import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { mediaItem } from '../../test/items';
import { renderApp } from '../../test/render';
import { toasts } from '../../core/ui/toast';
import { DiagnosticsSection } from './DiagnosticsSection';
import { diagnosticsText } from './diagnosticsText';

describe('DiagnosticsSection', () => {
  it('formats a report', () => {
    const text = diagnosticsText('1.0', 'playing', 'Clip', ['playing [a.m4a]']);
    expect(text).toContain('pipe for the web 1.0');
    expect(text).toContain('item: Clip');
    expect(text.endsWith('playing [a.m4a]')).toBe(true);
    expect(diagnosticsText('1.0', 'idle', null, [])).toContain('(no engine events yet)');
  });
  it('shows the engine log and copies it', async () => {
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText }, userAgent: 'test-agent' });
    const { controller, engine, flush } = renderApp(<DiagnosticsSection />);
    expect(screen.getByTestId('engine-log')).toHaveTextContent('No engine events yet.');
    await act(async () => {
      controller.playNow([mediaItem('a')]);
      await flush();
      engine.emit({ type: 'playing' });
    });
    expect(screen.getByTestId('engine-log')).toHaveTextContent('playing');
    await userEvent.click(screen.getByRole('button', { name: 'Copy diagnostics' }));
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(toasts.state.get()).toMatchObject({ kind: 'shown', message: 'Diagnostics copied' });
    vi.unstubAllGlobals();
  });
});
