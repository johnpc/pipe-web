#!/usr/bin/env node
// Prints what THIS browser build can decode (canPlayType per mime/codec the fixture backend
// offers) and whether a media-fragment start (#t=) on each fixture file reaches `playing`.
// CI runs it per engine so a decode failure in a scenario has an explanation next to it.
//   node scripts/codec-report.mjs --browser firefox --fixture http://127.0.0.1:8090
import { chromium, firefox, webkit } from '@playwright/test';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? fallback : process.argv[i + 1];
};
const BROWSER = arg('browser', 'chromium');
const FIXTURE = arg('fixture', 'http://127.0.0.1:8090');
const engine = { chromium, firefox, webkit }[BROWSER];
const MIMES = [
  'audio/mp4; codecs="mp4a.40.2"',
  'audio/webm; codecs="opus"',
  'video/mp4; codecs="avc1.64000c"',
  'video/webm; codecs="vp9"',
  'application/vnd.apple.mpegurl',
];
const FILES = ['audio.m4a', 'audio.webm', 'video.mp4', 'video.webm', 'video_only.mp4', 'video_only.webm'];

const browser = await engine.launch();
const page = await browser.newPage();
await page.goto(`${FIXTURE}/healthz`);
const canPlay = await page.evaluate((mimes) => {
  const v = document.createElement('video');
  return Object.fromEntries(mimes.map((m) => [m, v.canPlayType(m) || '(no)']));
}, MIMES);
const plays = {};
for (const file of FILES) {
  for (const start of [0, 2]) {
    plays[`${file}#t=${start}`] = await page.evaluate(
      ([url, startAt]) =>
        new Promise((resolve) => {
          const el = document.createElement(url.includes('audio') ? 'audio' : 'video');
          el.muted = true;
          const done = (r) => {
            el.pause();
            resolve(r);
          };
          el.addEventListener('playing', () => done(`playing@${el.currentTime.toFixed(1)}`));
          el.addEventListener('error', () => done(`error: ${el.error?.message ?? el.error?.code}`));
          setTimeout(() => done(`timeout ready=${el.readyState}`), 8000);
          el.src = startAt ? `${url}#t=${startAt}` : url;
          el.play().catch((e) => done(`play rejected: ${e.name}`));
        }),
      [`${FIXTURE}/media/${file}`, start],
    );
  }
}
console.log(JSON.stringify({ browser: BROWSER, canPlay, plays }, null, 1));
await browser.close();
