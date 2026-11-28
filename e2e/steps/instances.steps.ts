// Steps for the instance failover and audio language slices.
import { Given, Then, expect, FIXTURE_HOST } from './world';

/** Nothing listens on this loopback port: a connection is refused at once, no timeout involved. */
const DEAD_HOST = 'http://127.0.0.1:8091';

Given('pipe points at a dead instance with the fixture as fallback', async ({ world }) => {
  await world.freshInstall('/');
  await world.page.evaluate(
    ([dead, host]) =>
      window.pipe?.setSettings({ instance: dead, fallbackInstance: host, sponsorBlockBase: host }),
    [DEAD_HOST, FIXTURE_HOST],
  );
  await world.go('/');
});

Then(
  'the {string} select offers {string} and {string}',
  async ({ world }, label: string, first: string, second: string) => {
    const select = world.page.getByRole('combobox', { name: label, exact: true });
    await expect(select).toBeVisible();
    for (const name of [first, second])
      await expect(select.locator('option', { hasText: name })).toHaveCount(1);
  },
);

Then('the audio language playing is {string}', async ({ world }, code: string) =>
  expect.poll(async () => (await world.player()).audioLanguage, { timeout: 15_000 }).toBe(code),
);
