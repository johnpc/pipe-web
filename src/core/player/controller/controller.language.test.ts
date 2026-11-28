import { describe, expect, it } from 'vitest';
import { harness, item, streams } from './testHarness';

const dubbed = streams({
  hls: null,
  audioStreams: [
    {
      url: 'https://m/en.m4a',
      bitrate: 32,
      mimeType: 'audio/mp4',
      audioTrackLocale: 'en',
      audioTrackType: 'ORIGINAL',
    },
    {
      url: 'https://m/es.m4a',
      bitrate: 32,
      mimeType: 'audio/mp4',
      audioTrackLocale: 'es',
      audioTrackType: 'DUBBED',
    },
  ],
});

describe('PlayerController audio language', () => {
  it('plays the Settings language and publishes what the item offers', async () => {
    const { controller, engine, resolve, flush } = harness({ settings: { audioLanguage: 'es' } });
    resolve.mockImplementation(async () => dubbed);
    controller.playNow([item('a')]);
    await flush();
    expect(engine.loads[0]?.source.url).toBe('https://m/es.m4a');
    expect(controller.state.get()).toMatchObject({
      audioLanguages: ['original', 'en', 'es'],
      audioLanguage: 'es',
    });
  });
  it('switches the current item in place at the same position and remembers the pick per item', async () => {
    const { controller, engine, resolve, flush } = harness();
    resolve.mockImplementation(async () => dubbed);
    controller.playNow([item('a'), item('b')]);
    await flush();
    expect(engine.loads[0]?.source.url).toBe('https://m/en.m4a');
    expect(controller.state.get().audioLanguage).toBe('en');
    engine.emit({ type: 'playing' });
    engine.emit({ type: 'time', currentTime: 12, duration: 30 });
    controller.setAudioLanguage('es');
    // Reloading: the language is unknown until the item resolves again.
    expect(controller.state.get().audioLanguage).toBeNull();
    await flush();
    expect(engine.loads[1]?.source.url).toBe('https://m/es.m4a');
    expect(engine.loads[1]?.options.startAt).toBe(12);
    expect(controller.state.get().audioLanguage).toBe('es');
    controller.next();
    await flush();
    expect(engine.loads[2]?.source.url).toBe('https://m/en.m4a');
    controller.previous();
    await flush();
    expect(engine.loads[3]?.source.url).toBe('https://m/es.m4a');
    expect(controller.state.get().audioOverrides).toEqual({ a: 'es' });
  });
  it('is a no-op with nothing playing and clears the offer on stop and on an unlabelled item', async () => {
    const { controller, engine, resolve, flush } = harness();
    controller.setAudioLanguage('es');
    expect(engine.loads).toHaveLength(0);
    resolve.mockImplementation(async () => dubbed);
    controller.playNow([item('a')]);
    await flush();
    expect(controller.state.get().audioLanguages).toHaveLength(3);
    controller.stop();
    expect(controller.state.get()).toMatchObject({ audioLanguages: [], audioLanguage: null });
    resolve.mockImplementation(async () => streams());
    controller.playNow([item('b')]);
    await flush();
    expect(controller.state.get()).toMatchObject({ audioLanguages: [], audioLanguage: null });
  });
});
