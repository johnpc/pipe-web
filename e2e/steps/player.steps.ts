import { Given, When, Then, expect, type PipeWorld } from './world';
import { rows } from './common.steps';

const FIRST = 'Guess What Age Punched You';

/**
 * The watch page starts its video itself. A browser may refuse autoplay without a gesture
 * (Firefox/WebKit under Playwright): the player then rests paused behind the big play glyph,
 * and one click on it is the gesture. Waits on the phase, never on time.
 */
export async function ensurePlaying(world: PipeWorld): Promise<void> {
  await expect
    .poll(async () => (await world.player()).phase, { timeout: 15_000 })
    .toMatch(/^(playing|paused|failed)$/);
  if ((await world.player()).phase !== 'playing') await pressPlayGlyph(world);
  await expect.poll(async () => (await world.player()).phase, { timeout: 15_000 }).toBe('playing');
}

/** The glyph unmounts the moment playback starts; if it went while we aimed, playback is what we wanted. */
async function pressPlayGlyph(world: PipeWorld): Promise<void> {
  try {
    await world.page.getByTestId('overlay-play').click({ timeout: 10_000 });
  } catch (e) {
    if ((await world.player()).phase !== 'playing') throw e;
  }
}

Given('a video is playing', async ({ world }) => {
  await world.withFixtureInstance('/watch?v=gar4U3n-ILY');
  await ensurePlaying(world);
});
Then('the video starts playing', async ({ world }) => ensurePlaying(world));
// A list row either plays on tap (feed, history) or opens the watch page (search, channel); either way, end up playing.
async function playRow(world: PipeWorld, n: number): Promise<void> {
  const row = rows(world).nth(n);
  await row.getByTestId('row-title').waitFor();
  const opensDetail = (await row.locator('a[href*="/watch?v="]').count()) > 0;
  await row.getByTestId('row-title').click();
  if (opensDetail) await ensurePlaying(world);
}
When('I play the first row', async ({ world }) => playRow(world, 0));
When('I play row {int}', async ({ world }, n: number) => playRow(world, n - 1));
When('I open the row menu of row {int}', async ({ world }, n: number) =>
  rows(world)
    .nth(n - 1)
    .getByRole('button', { name: /More actions/ })
    .click(),
);
When('I seek to the end', async ({ world }) => world.page.evaluate(() => window.pipe?.seek(29.5)));
// On desktop the Now Playing column is always open; phones/tablets expand the mini bar.
When('I open the player', async ({ world }) => {
  const layout = await world.page.getByTestId('app-root').getAttribute('data-layout');
  if (layout !== 'desktop') await world.page.getByRole('button', { name: 'Open player' }).click();
});
When('I toggle play\\/pause', async ({ world }) =>
  world.page.getByTestId('play-pause').or(world.page.getByTestId('mini-play-pause')).first().click(),
);

// Desktop has no mini bar: the title lives in the Now Playing column instead.
Then('the mini player shows {string}', async ({ world }, title: string) => {
  const layout = await world.page.getByTestId('app-root').getAttribute('data-layout');
  await expect(world.page.getByTestId(layout === 'desktop' ? 'now-playing-title' : 'mini-title')).toHaveText(
    title,
  );
});
// A failed phase carries its reason so a CI log says WHY, not just "failed".
Then('the player phase becomes {string}', async ({ world }, phase: string) =>
  expect
    .poll(
      async () => {
        const p = await world.player();
        return p.phase === 'failed' && phase !== 'failed'
          ? `failed: ${p.error ?? 'unknown'} | ${p.log.join(' → ')}`
          : p.phase;
      },
      { timeout: 15_000 },
    )
    .toBe(phase),
);
Then('the player title is {string}', async ({ world }, title: string) =>
  expect.poll(async () => (await world.player()).title).toBe(title),
);
Then('playback passes {int} seconds', async ({ world }, s: number) =>
  expect.poll(async () => (await world.player()).currentTime, { timeout: 20_000 }).toBeGreaterThan(s),
);
Then('playback stays paused for {int} seconds', async ({ world }, s: number) => {
  const before = await world.player();
  await world.page.waitForTimeout(s * 1000);
  const after = await world.player();
  expect(after.phase).toBe('paused');
  expect(Math.abs(after.currentTime - before.currentTime)).toBeLessThan(0.5);
});
Then('the queue has {int} items', async ({ world }, n: number) =>
  expect.poll(async () => (await world.player()).queue.length).toBe(n),
);
Then('the queue is {string}', async ({ world }, csv: string) =>
  expect.poll(async () => (await world.player()).queue.join(' | ')).toBe(csv),
);
Then('the full player is open', async ({ world }) =>
  expect(world.page.getByTestId('now-playing')).toBeVisible(),
);
Then('the now playing title is {string}', async ({ world }, t: string) =>
  expect(world.page.getByTestId('now-playing-title')).toHaveText(t),
);
Then('the mini player status says {string}', async ({ world }, s: string) => {
  const layout = await world.page.getByTestId('app-root').getAttribute('data-layout');
  await expect(world.page.getByTestId(layout === 'desktop' ? 'player-status' : 'mini-status')).toHaveText(s, {
    timeout: 20_000,
  });
});
Then('the video surface is in {string} mode', async ({ world }, mode: string) =>
  expect(world.page.getByTestId('video-surface')).toHaveAttribute('data-mode', mode),
);
Then('the first fixture video is playing', async ({ world }) => {
  await expect.poll(async () => (await world.player()).phase, { timeout: 15_000 }).toBe('playing');
  await expect.poll(async () => (await world.player()).title).toBe(FIRST);
});
Then('a skip toast says {string}', async ({ world }, text: string) =>
  expect(world.page.getByTestId('toast')).toHaveText(text, { timeout: 20_000 }),
);
// Pictures, not just sound: the browser's decoded-frame counter must move (Playwright WebKit
// screenshots of accelerated video come out black, so a screenshot cannot prove this).
Then('the video is rendering frames', async ({ world }) =>
  expect.poll(async () => (await world.player()).videoFrames, { timeout: 15_000 }).toBeGreaterThan(0),
);
Then('the player reports no error', async ({ world }) => expect((await world.player()).error).toBeNull());
Then('the player is full screen', async ({ world }) =>
  expect.poll(() => world.page.evaluate(() => document.fullscreenElement !== null)).toBe(true),
);
Then('the player is not full screen', async ({ world }) =>
  expect.poll(() => world.page.evaluate(() => document.fullscreenElement !== null)).toBe(false),
);
Then('the layout is {string}', async ({ world }, layout: string) =>
  expect(world.page.getByTestId('app-root')).toHaveAttribute('data-layout', layout),
);
