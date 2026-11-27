import { describe, expect, it } from 'vitest';
import type { MediaItem } from '../../library/models';
import { INITIAL_LIFECYCLE, intendsToPlay, reduce, statusText, type LifecycleState } from './lifecycle';

const item: MediaItem = {
  videoId: 'v',
  title: 'T',
  artist: 'A',
  channelId: null,
  thumbnail: '',
  duration: 30,
  uploaded: null,
  uploadedDate: null,
  isLive: false,
  isShort: false,
};
const loaded = (): LifecycleState => reduce(INITIAL_LIFECYCLE, { type: 'load', item, startAt: 4 }).state;

describe('lifecycle', () => {
  it('load → resolving with a resolve effect and a new generation', () => {
    const t = reduce(INITIAL_LIFECYCLE, { type: 'load', item, startAt: 4 });
    expect(t.state.phase).toEqual({ kind: 'resolving' });
    expect(t.state.generation).toBe(1);
    expect(t.effects).toEqual([{ type: 'resolve', item, generation: 1 }]);
  });
  it('ignores stale resolutions', () => {
    const s = loaded();
    expect(reduce(s, { type: 'resolved', generation: 0 }).state).toBe(s);
    expect(reduce(s, { type: 'resolveFailed', generation: 0, message: 'x' }).state).toBe(s);
  });
  it('resolved → loading → buffering → playing', () => {
    let s = reduce(loaded(), { type: 'resolved', generation: 1 });
    expect(s.state.phase.kind).toBe('loading');
    expect(s.effects).toEqual([{ type: 'play' }]);
    s = reduce(s.state, { type: 'playerStarted' });
    expect(s.state.phase.kind).toBe('buffering');
    s = reduce(s.state, { type: 'status', status: 'playing' });
    expect(s.state.phase.kind).toBe('playing');
    expect(reduce(s.state, { type: 'status', status: 'waiting' }).state.phase.kind).toBe('buffering');
    expect(reduce(s.state, { type: 'status', status: 'paused' }).state.phase.kind).toBe('paused');
  });
  it('a pause cannot demote a failed or idle phase (a rejected play() after failure)', () => {
    const failed: LifecycleState = { ...loaded(), phase: { kind: 'failed', message: 'x' } };
    expect(reduce(failed, { type: 'status', status: 'paused' }).state).toBe(failed);
    expect(reduce(INITIAL_LIFECYCLE, { type: 'status', status: 'paused' }).state).toBe(INITIAL_LIFECYCLE);
  });
  it('waiting while paused is ignored', () => {
    const paused = reduce(loaded(), { type: 'status', status: 'paused' }).state;
    expect(reduce(paused, { type: 'status', status: 'waiting' }).state).toBe(paused);
  });
  it('a premature end re-resolves once from where it stopped, then fails', () => {
    const playing = reduce(loaded(), { type: 'status', status: 'playing' }).state;
    const retry = reduce(playing, { type: 'ended', reached: 10, expected: 30 });
    expect(retry.state.phase.kind).toBe('resolving');
    expect(retry.state.startAt).toBe(10);
    expect(retry.state.retriesLeft).toBe(0);
    const fail = reduce(retry.state, { type: 'ended', reached: 12, expected: 30 });
    expect(fail.state.phase).toEqual({ kind: 'failed', message: 'Stream ended early' });
    expect(fail.effects).toEqual([{ type: 'surfaceError', message: 'Stream ended early' }]);
  });
  it('a genuine finish advances', () => {
    const playing = reduce(loaded(), { type: 'status', status: 'playing' }).state;
    expect(reduce(playing, { type: 'ended', reached: 29.5, expected: 30 }).effects).toEqual([
      { type: 'advance' },
    ]);
  });
  it('load failures retry then surface', () => {
    const s = loaded();
    const retry = reduce(s, { type: 'loadFailed', message: 'bad' });
    expect(retry.effects[0]?.type).toBe('resolve');
    const fail = reduce(retry.state, {
      type: 'resolveFailed',
      generation: retry.state.generation,
      message: 'bad',
    });
    expect(fail.state.phase.kind).toBe('failed');
  });
  it('pause / resume / stop / restored', () => {
    expect(reduce(INITIAL_LIFECYCLE, { type: 'pause' }).effects).toEqual([]);
    const paused = reduce(loaded(), { type: 'pause' });
    expect(paused.state.phase.kind).toBe('paused');
    expect(paused.effects).toEqual([{ type: 'pause' }]);
    const resumed = reduce(paused.state, { type: 'resume' });
    expect(resumed.state.phase.kind).toBe('playing');
    expect(resumed.effects).toEqual([{ type: 'play' }]);
    const failed: LifecycleState = { ...paused.state, phase: { kind: 'failed', message: 'x' } };
    expect(reduce(failed, { type: 'resume' }).state.phase.kind).toBe('failed');
    const stopped = reduce(paused.state, { type: 'stop' });
    expect(stopped.state.phase.kind).toBe('idle');
    expect(stopped.state.generation).toBe(paused.state.generation + 1);
    const restored = reduce(INITIAL_LIFECYCLE, { type: 'restored', item, startAt: 7 });
    expect(restored.state).toMatchObject({ phase: { kind: 'paused' }, item, startAt: 7 });
  });
  it('derives intent and copy', () => {
    expect(intendsToPlay({ kind: 'resolving' })).toBe(true);
    expect(intendsToPlay({ kind: 'paused' })).toBe(false);
    expect(statusText({ kind: 'loading' })).toBe('Loading…');
    expect(statusText({ kind: 'buffering' })).toBe('Buffering…');
    expect(statusText({ kind: 'failed', message: '' })).toContain('retry');
    expect(statusText({ kind: 'playing' })).toBeNull();
  });
});
