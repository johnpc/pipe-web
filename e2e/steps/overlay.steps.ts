// The controls drawn on the picture (player-controls, watch-page) and the address bar (youtube-urls).
import { Then, When, expect } from './world';

const overlay = (world: {
  page: import('@playwright/test').Page;
}): ReturnType<typeof world.page.getByTestId> => world.page.getByTestId('player-overlay');

When('I move the pointer over the picture', async ({ world }) => overlay(world).hover());
When('I move the pointer away from the picture', async ({ world }) => {
  await overlay(world).hover();
  await world.page.mouse.move(5, 5);
});
When('I tap the picture', async ({ world }) => overlay(world).tap({ position: { x: 40, y: 40 } }));
// `.first()`: while stopped the picture shows Play twice (the big glyph and the bar); both do the same.
When('I click the picture control {string}', async ({ world }, name: string) =>
  overlay(world).getByRole('button', { name, exact: true }).first().click(),
);
When('I choose {string} in the picture control {string}', async ({ world }, option: string, label: string) =>
  overlay(world).getByLabel(label, { exact: true }).selectOption({ label: option }),
);
Then('the picture controls are {string}', async ({ world }, state: string) =>
  expect(overlay(world)).toHaveAttribute('data-controls', state),
);
Then('the caption line reads {string}', async ({ world }, text: string) =>
  expect(world.page.getByTestId('caption-cue')).toHaveText(text, { timeout: 15_000 }),
);
Then('the player is muted', async ({ world }) =>
  expect.poll(async () => (await world.player()).muted).toBe(true),
);
Then('the stage hosts the picture', async ({ world }) =>
  expect(world.page.getByTestId('watch-stage')).toHaveAttribute('data-host', 'stage'),
);
Then('there is exactly one video surface', async ({ world }) =>
  expect(world.page.getByTestId('video-surface')).toHaveCount(1),
);
Then('the address is {string}', async ({ world }, address: string) =>
  expect
    .poll(() => {
      const u = new URL(world.page.url());
      u.searchParams.delete('e2e');
      return `${u.pathname}${u.search}`;
    })
    .toBe(address),
);
