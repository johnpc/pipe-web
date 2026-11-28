// Steps for the full player's tab strip and its Transcript tab. The panel-scoped
// variants exist because on desktop the watch page sits beside the Now Playing
// column, so a page-wide "I see" could be satisfied by the page, not the tab.
import { Given, Then, When, expect, type PipeWorld } from './world';

const panel = (world: PipeWorld): ReturnType<PipeWorld['page']['getByRole']> =>
  world.page.getByRole('tabpanel');

Then('the player tabs are {string}', async ({ world }, csv: string) =>
  expect(world.page.getByTestId('player-tabs').getByRole('tab')).toHaveText(csv.split(', ')),
);
Then('the player tab {string} is selected', async ({ world }, name: string) =>
  expect(world.page.getByTestId('player-tabs').getByRole('tab', { name })).toHaveAttribute(
    'aria-selected',
    'true',
  ),
);
Then('the player tab panel shows {string}', async ({ world }, text: string) =>
  expect(panel(world).getByText(text, { exact: false }).first()).toBeVisible(),
);
Then('the player tab panel does not show {string}', async ({ world }, text: string) =>
  expect(panel(world).getByText(text, { exact: false })).toHaveCount(0),
);
When('I click {string} in the player tab panel', async ({ world }, name: string) =>
  panel(world).getByRole('button', { name }).first().click(),
);
// A tapped transcript cue moves the playhead to its start; the clip only advances in real time otherwise.
Then('playback is at or past {int} seconds', async ({ world }, s: number) =>
  expect.poll(async () => (await world.player()).currentTime).toBeGreaterThanOrEqual(s),
);
// Headless Chromium refuses navigator.clipboard.writeText unless the context grants it;
// Firefox and WebKit have no such permission to grant (the transcript leg runs on Chromium).
Given('the browser allows clipboard writes', async ({ world }) => {
  const context = world.page.context();
  if (context.browser()?.browserType().name() === 'chromium')
    await context.grantPermissions(['clipboard-write']);
});
