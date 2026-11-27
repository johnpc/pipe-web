#!/usr/bin/env node
// Proves video mode and Picture in Picture against a REAL Piped instance in Chromium:
// plays the first search result, switches to Video, waits for decoded frames at a real
// resolution, then enters PiP. Prints one JSON line; exits 1 on any miss.
//   node scripts/verify-real-video.mjs --base https://pipe.jpc.io --instance https://pipedapi.jpc.io --query veritasium
import { chromium } from '@playwright/test';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? fallback : process.argv[i + 1];
};
const BASE = arg('base', 'http://127.0.0.1:4173');
const INSTANCE = arg('instance', 'https://pipedapi.jpc.io');
const QUERY = arg('query', 'veritasium');

const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const url = (path) => `${BASE}${path}${path.includes('?') ? '&' : '?'}e2e=1`;
await page.goto(url('/'));
await page.getByTestId('app-root').waitFor();
await page.evaluate((i) => {
  localStorage.clear();
  window.pipe.setSettings({ instance: i });
}, INSTANCE);
await page.goto(url('/search'));
await page.getByTestId('search-input').fill(QUERY);
await page.keyboard.press('Enter');
await page.locator('[data-testid="video-row"] a[href*="/watch/"]').first().click();
await page.getByTestId('play-button').click({ timeout: 30_000 });
const probe = () => page.evaluate(() => window.pipe.playerState());
const until = async (test, ms) => {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const s = await probe();
    if (test(s)) return s;
    await page.waitForTimeout(250);
  }
  throw new Error(`timed out: ${JSON.stringify(await probe())}`);
};
await until((s) => s.phase === 'playing' && s.currentTime > 1, 30_000);
await page.getByRole('button', { name: 'Video' }).click();
const video = await until((s) => s.phase === 'playing' && s.videoFrames > 30, 45_000);
const size = await page.evaluate(() => {
  const el = document.querySelector('video.pipe-media');
  return { width: el?.videoWidth ?? 0, height: el?.videoHeight ?? 0 };
});
await page.getByRole('button', { name: 'Picture in Picture' }).click();
await page.waitForTimeout(1000);
const pip = await page.evaluate(() => document.pictureInPictureElement?.tagName ?? null);
const result = { title: video.title, frames: video.videoFrames, ...size, pip, errors };
console.log(JSON.stringify(result));
await browser.close();
if (!(video.videoFrames > 30 && size.height > 0 && pip === 'VIDEO' && errors.length === 0)) process.exit(1);
