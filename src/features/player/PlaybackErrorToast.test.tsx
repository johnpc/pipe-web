import { act } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mediaItem } from '../../test/items';
import { renderApp } from '../../test/render';
import { toasts } from '../../core/ui/toast';
import { PlaybackErrorToast } from './PlaybackErrorToast';

describe('PlaybackErrorToast', () => {
  it('announces why an item could not play', () => {
    const { controller } = renderApp(<PlaybackErrorToast />);
    act(() =>
      controller.state.set((s) => ({
        ...s,
        queue: { items: [mediaItem('v', { title: 'Clip' })], index: 0 },
        lifecycle: { ...s.lifecycle, phase: { kind: 'failed', message: 'Stream ended early' } },
        error: 'Stream ended early',
      })),
    );
    expect(toasts.state.get()).toMatchObject({
      kind: 'shown',
      message: "Couldn't play Clip — Stream ended early",
    });
  });
});
