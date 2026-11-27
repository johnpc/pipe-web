import { Given, When, Then, Step, expect, type PipeWorld } from './world';

const MRBEAST = { id: 'UCX6OQ3DkcsbYNE6H8uQQuVA', name: 'MrBeast' };

Given('a fresh install of pipe', async ({ world }) => world.freshInstall());
Given('pipe is set up with the fixture instance', async ({ world }) => world.withFixtureInstance());
Given('I follow the fixture channel', async ({ world }) => {
  await world.follow([MRBEAST]);
  await world.go('/');
});
Step('I open {string}', async ({ world }, path: string) => world.go(path));
When('I reload the page', async ({ world }) =>
  world.page.reload().then(() => expect(world.page.getByTestId('app-root')).toBeVisible()),
);

When('I click {string}', async ({ world }, name: string) => world.click(name));
When('I click the link {string}', async ({ world }, name: string) =>
  world.page.getByRole('link', { name }).first().click(),
);
When('I click the tab {string}', async ({ world }, name: string) =>
  world.page.getByRole('tab', { name }).click(),
);
When('I type {string} into {string}', async ({ world }, text: string, label: string) =>
  world.page.getByLabel(label, { exact: true }).fill(text),
);
When('I toggle the switch {string}', async ({ world }, name: string) =>
  world.page.getByRole('switch', { name }).click({ force: true }),
);
When('I click {string} in the {string} section', async ({ world }, name: string, section: string) =>
  world.page.getByRole('region', { name: section }).getByRole('button', { name }).click(),
);
When('I press {string}', async ({ world }, key: string) => world.page.keyboard.press(key));
When('I choose {string} in {string}', async ({ world }, option: string, label: string) =>
  world.page.getByLabel(label).selectOption({ label: option }),
);

Then('the {string} selection is {string}', async ({ world }, label: string, value: string) =>
  expect(world.page.getByLabel(label, { exact: true })).toHaveValue(value),
);
Then('I see {string}', async ({ world }, text: string) => world.seeText(text));
Then('I do not see {string}', async ({ world }, text: string) => world.notSeeText(text));
Then('I see the instance setup screen', async ({ world }) =>
  expect(world.page.getByTestId('instance-setup')).toBeVisible(),
);
Then('I do not see the instance setup screen', async ({ world }) =>
  expect(world.page.getByTestId('instance-setup')).toHaveCount(0),
);
Then('I see the {string} screen', async ({ world }, title: string) =>
  expect(world.page.getByRole('heading', { level: 1, name: title })).toBeVisible(),
);
Then('the button {string} is pressed', async ({ world }, name: string) =>
  expect(world.page.getByRole('button', { name }).first()).toHaveAttribute('aria-pressed', 'true'),
);
Then('there are {int} video rows', async ({ world }, n: number) =>
  expect(world.page.getByTestId('video-row')).toHaveCount(n),
);
Then('there are no channel rows', async ({ world }) =>
  expect(world.page.getByTestId('channel-row')).toHaveCount(0),
);
Then('there is at least one video row', async ({ world }) =>
  expect(world.page.getByTestId('video-row').first()).toBeVisible(),
);

export const rows = (world: PipeWorld): ReturnType<PipeWorld['page']['getByTestId']> =>
  world.page.getByTestId('video-row');
