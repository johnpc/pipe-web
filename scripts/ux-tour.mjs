#!/usr/bin/env node
// Visual tour: drives the app in a real browser over the fake Piped backend and
// writes screenshots + a screen recording per viewport/theme into artifacts/tour/.
// Used by humans and by the UI/UX judge agent to look at the real experience.
//   node scripts/ux-tour.mjs [--base http://127.0.0.1:4173] [--fixture http://127.0.0.1:8090]
//                            [--browser chromium|firefox|webkit] [--out artifacts/tour]
import { chromium, firefox, webkit } from '@playwright/test';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? fallback : process.argv[i + 1];
};
const BASE = arg('base', 'http://127.0.0.1:4173');
const FIXTURE = arg('fixture', 'http://127.0.0.1:8090');
const OUT = arg('out', 'artifacts/tour');
const ENGINE = { chromium, firefox, webkit }[arg('browser', 'chromium')];
const CHANNEL = 'UCX6OQ3DkcsbYNE6H8uQQuVA';
const VIEWPORTS = [
  { name: 'phone', width: 390, height: 844, scheme: 'dark', touch: true },
  { name: 'tablet', width: 900, height: 1180, scheme: 'light', touch: true },
  { name: 'desktop', width: 1440, height: 900, scheme: 'dark', touch: false },
];

const url = (path) => {
  const u = new URL(path, BASE);
  u.searchParams.set('e2e', '1');
  return u.toString();
};

async function tour(browser, vp) {
  const dir = join(OUT, vp.name);
  mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    colorScheme: vp.scheme,
    hasTouch: vp.touch,
    recordVideo: { dir, size: { width: vp.width, height: vp.height } },
  });
  const page = await ctx.newPage();
  const log = [];
  page.on('pageerror', (e) => log.push({ type: 'pageerror', text: e.message }));
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') log.push({ type: m.type(), text: m.text() });
  });
  const shots = [];
  const shot = async (name) => {
    const file = join(dir, `${String(shots.length + 1).padStart(2, '0')}-${name}.png`);
    // Every <img> decoded and the 150 ms fade finished, so the stills show artwork, not placeholders.
    await page.waitForFunction(
      () => [...document.images].every((i) => !i.src || (i.complete && i.naturalWidth > 0)),
      null,
      { timeout: 10_000 },
    );
    await page.waitForTimeout(250);
    await page.screenshot({ path: file });
    shots.push(file);
  };
  const settledPlayer = async (phase) => {
    const t0 = Date.now();
    while (Date.now() - t0 < 15_000) {
      const s = await page.evaluate(() => window.pipe?.playerState());
      if (s?.phase === phase) return Date.now() - t0;
      await page.waitForTimeout(100);
    }
    throw new Error(`player never reached ${phase}`);
  };
  const timings = {};

  await page.goto(url('/'));
  await page.evaluate(() => localStorage.clear());
  await page.goto(url('/'));
  await page.getByTestId('instance-setup').waitFor();
  await shot('setup');
  await page.evaluate((h) => window.pipe.setSettings({ instance: h, sponsorBlockBase: h }), FIXTURE);
  await page.goto(url('/'));
  await page.getByText('Follow channels').waitFor();
  await shot('feed-empty');
  await page.evaluate((id) => window.pipe.follow([{ id, name: 'MrBeast', thumbnail: '' }]), CHANNEL);
  await page.goto(url('/'));
  await page.getByTestId('video-row').first().waitFor();
  await shot('feed');
  const t = Date.now();
  await page.getByTestId('video-row').first().getByRole('button').first().click();
  timings.clickToPlayingMs = await settledPlayer('playing');
  await page.waitForTimeout(1200);
  await shot('feed-playing');
  if (vp.name !== 'desktop') {
    await page.getByRole('button', { name: 'Open player' }).click();
    await page.getByTestId('now-playing').waitFor();
    await shot('full-player-audio');
    await page.getByRole('button', { name: 'Video' }).click();
    await settledPlayer('playing');
    await page.waitForTimeout(1500);
    await shot('full-player-video');
    await page.keyboard.press('Escape');
  } else {
    await page.getByRole('button', { name: 'Video' }).click();
    await settledPlayer('playing');
    await page.waitForTimeout(1500);
    await shot('desktop-video');
  }
  await page.goto(url('/search'));
  await page.getByLabel('Search').fill('beast');
  await page.getByText('Guess What Age Punched You').waitFor();
  await shot('search');
  await page.goto(url(`/channel/${CHANNEL}`));
  await page.getByTestId('follow-button').waitFor();
  await shot('channel');
  await page.goto(url('/watch/gar4U3n-ILY'));
  await page.getByTestId('play-button').waitFor();
  await shot('watch');
  await page.goto(url('/recents'));
  await page.getByTestId('video-row').first().waitFor();
  await shot('recents');
  await page.goto(url('/settings'));
  await page.getByTestId('settings').waitFor();
  await shot('settings');
  void t;
  await ctx.close();
  const video = await page.video()?.path();
  return { viewport: vp, shots, video, contactSheet: contactSheet(video, dir), timings, log };
}

/** One frame per second of the recording, tiled, so a reviewer sees the motion at a glance (needs ffmpeg). */
function contactSheet(video, dir) {
  if (!video) return null;
  const out = join(dir, 'contact-sheet.png');
  const r = spawnSync('ffmpeg', [
    '-loglevel',
    'error',
    '-y',
    '-i',
    video,
    '-vf',
    'fps=1,scale=iw/2:-1,tile=6x4',
    out,
  ]);
  return r.status === 0 ? out : null;
}

const browser = await ENGINE.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const results = [];
for (const vp of VIEWPORTS) results.push(await tour(browser, vp));
await browser.close();
mkdirSync(OUT, { recursive: true });
writeFileSync(
  join(OUT, 'manifest.json'),
  JSON.stringify({ base: BASE, browser: arg('browser', 'chromium'), results }, null, 2),
);
for (const r of results)
  console.log(
    `${r.viewport.name}: ${r.shots.length} shots, video ${r.video}, click→playing ${r.timings.clickToPlayingMs} ms, ${r.log.length} console issues`,
  );
