import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

// Gherkin specs under e2e/features run against the app over the hermetic fake
// Piped backend (e2e/fixtures/piped/server.py on 127.0.0.1:8090): real JSON
// fixtures plus a synthetic 30 s clip served as HLS/MP4/M4A, so playback is
// proven end to end with no YouTube anywhere.
const testDir = defineBddConfig({
  features: 'e2e/features/**/*.feature',
  steps: 'e2e/steps/**/*.ts',
  missingSteps: process.env.CI ? 'fail-on-gen' : 'skip-scenario',
});

const TAG = process.env.E2E_TAG ? `@${process.env.E2E_TAG}` : undefined;
const PORT = Number(process.env.E2E_PORT ?? 4173);
const PREVIEW = Boolean(process.env.CI) || process.env.E2E_PREVIEW === '1';
// E2E_BROWSER picks the engine for the cross-browser smoke leg; chromium by default.
const BROWSER = process.env.E2E_BROWSER ?? 'chromium';
const DEVICE = { chromium: 'Desktop Chrome', firefox: 'Desktop Firefox', webkit: 'Desktop Safari' }[BROWSER];

export default defineConfig({
  testDir,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0, // there is no such thing as a flaky test
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  outputDir: 'test-results',
  ...(TAG ? { grep: new RegExp(TAG) } : {}),
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    video: process.env.E2E_VIDEO ? 'on' : 'retain-on-failure',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    // Chromium-only flag (WebKit refuses unknown args). Scenarios click to play, so autoplay policy rarely matters anyway.
    launchOptions: BROWSER === 'chromium' ? { args: ['--autoplay-policy=no-user-gesture-required'] } : {},
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices[DEVICE ?? 'Desktop Chrome'], viewport: { width: 1440, height: 900 } },
      grepInvert: /@phone/,
    },
    {
      name: 'phone',
      use: { ...devices[DEVICE ?? 'Desktop Chrome'], viewport: { width: 390, height: 844 }, hasTouch: true },
      grep: TAG ? new RegExp(`${TAG}.*@phone|@phone.*${TAG}`, 's') : /@phone/,
    },
  ],
  webServer: [
    {
      command: 'npm run fixtures:serve',
      port: 8090,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
    {
      command: PREVIEW
        ? `npx vite preview --port ${PORT} --strictPort`
        : `npx vite --port ${PORT} --strictPort`,
      port: PORT,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
});
