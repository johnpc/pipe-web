import { act } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../../test/render';
import { toasts } from '../../core/ui/toast';
import { SponsorToast } from './SponsorToast';

describe('SponsorToast', () => {
  it('announces a SponsorBlock skip and clears it', () => {
    const { controller } = renderApp(<SponsorToast />);
    act(() => controller.state.set((s) => ({ ...s, lastSkip: { category: 'selfpromo', at: 1 } })));
    expect(toasts.state.get()).toMatchObject({ kind: 'shown', message: 'Skipped self-promotion' });
    expect(controller.state.get().lastSkip).toBeNull();
  });
});
