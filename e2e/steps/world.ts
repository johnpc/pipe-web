// Shared acceptance harness: a real browser over the built app and the fake
// Piped backend (e2e/fixtures/piped/server.py). Assertions read the DOM or the
// `window.pipe` test seam; waits are on real conditions, never sleeps.
import { createBdd, test as base } from 'playwright-bdd';
import { expect, type Page } from '@playwright/test';

export const FIXTURE_HOST = 'http://127.0.0.1:8090';

export interface PlayerProbe {
  phase: string;
  title: string | null;
  currentTime: number;
  duration: number;
  queue: string[];
  index: number;
  error: string | null;
  videoFrames: number;
  volume: number;
  muted: boolean;
  audioLanguage: string | null;
  log: string[];
}

export interface PipeWorld {
  page: Page;
  /** Clean profile, no instance chosen. */
  freshInstall(path?: string): Promise<void>;
  /** Clean profile with the fixture backend as the instance (SponsorBlock routed there too). */
  withFixtureInstance(path?: string): Promise<void>;
  follow(channels: { id: string; name: string }[]): Promise<void>;
  go(path: string): Promise<void>;
  player(): Promise<PlayerProbe>;
  seeText(text: string): Promise<void>;
  notSeeText(text: string): Promise<void>;
  click(name: string | RegExp): Promise<void>;
}

async function settled(page: Page): Promise<void> {
  await expect(page.getByTestId('app-root')).toBeVisible();
}

export const test = base.extend<{ world: PipeWorld }>({
  world: async ({ page }, use) => {
    const open = async (path: string): Promise<void> => {
      const url = new URL(path, 'http://127.0.0.1');
      url.searchParams.set('e2e', '1');
      await page.goto(`${url.pathname}${url.search}`);
      await settled(page);
    };
    const world: PipeWorld = {
      page,
      async freshInstall(path = '/') {
        await open('/');
        await page.evaluate(() => localStorage.clear());
        await open(path);
      },
      async withFixtureInstance(path = '/') {
        await world.freshInstall('/');
        await page.evaluate(
          (host) => window.pipe?.setSettings({ instance: host, sponsorBlockBase: host }),
          FIXTURE_HOST,
        );
        await open(path);
      },
      async follow(channels) {
        await page.evaluate(
          (list) => window.pipe?.follow(list.map((c) => ({ ...c, thumbnail: '' }))),
          channels,
        );
      },
      go: open,
      player: () =>
        page.evaluate(
          () =>
            window.pipe?.playerState() ?? {
              phase: 'none',
              title: null,
              currentTime: 0,
              duration: 0,
              queue: [],
              index: -1,
              error: null,
              videoFrames: -1,
              volume: 1,
              muted: false,
              audioLanguage: null,
              log: [],
            },
        ),
      async seeText(text) {
        await expect(page.getByText(text, { exact: false }).first()).toBeVisible();
      },
      async notSeeText(text) {
        await expect(page.getByText(text, { exact: false })).toHaveCount(0);
      },
      async click(name) {
        await page.getByRole('button', { name }).first().click();
      },
    };
    await use(world);
  },
});

export const { Given, When, Then, Step } = createBdd(test);
export { expect };

declare global {
  interface Window {
    pipe?: {
      setSettings(patch: Record<string, unknown>): void;
      follow(channels: { id: string; name: string; thumbnail: string }[]): void;
      playerState(): PlayerProbe;
      seek(seconds: number): void;
    };
  }
}
