import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ReactNode } from 'react';
import { memoryStorage } from '../kv/kv';
import { SettingsProvider } from './SettingsProvider';
import { useSettings } from './useSettings';

describe('SettingsProvider', () => {
  it('persists updates and resets', () => {
    const storage = memoryStorage();
    const wrapper = ({ children }: { children: ReactNode }): ReactNode => (
      <SettingsProvider storage={storage}>{children}</SettingsProvider>
    );
    const { result } = renderHook(() => useSettings(), { wrapper });
    act(() => result.current.update({ instance: 'https://a' }));
    expect(result.current.settings.instance).toBe('https://a');
    expect(JSON.parse(storage.getItem('pipe.settings') ?? '{}')).toMatchObject({ instance: 'https://a' });
    act(() => result.current.reset());
    expect(result.current.settings.instance).toBe('');
    expect(JSON.parse(storage.getItem('pipe.settings') ?? '{}')).toMatchObject({ instance: '' });
  });
  it('throws outside the provider', () => {
    expect(() => renderHook(() => useSettings())).toThrow(/SettingsProvider/);
  });
});
