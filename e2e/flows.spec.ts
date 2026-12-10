import { expect, test } from '@playwright/test';

test('home: the opening question reveals the worked answer', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'About 95%' }).click();
  await expect(page.getByText('The answer is about 2%.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'About 50%' })).toBeDisabled();
});

test('Bayes lab: sliders and the result switch drive the post-test probability', async ({ page }) => {
  await page.goto('/labs/bayes');
  const after = (kind: string) => page.getByText(`After a ${kind} result`, { exact: true }).locator('xpath=following-sibling::div[1]');
  const before = await after('positive').innerText();
  const slider = page.getByRole('slider', { name: 'Pre-test probability' });
  await slider.focus();
  for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowRight');
  await expect(after('positive')).not.toHaveText(before);
  await page.getByText('Negative', { exact: true }).click();
  await expect(after('negative')).toBeVisible();
});

test('a case can be played to its debrief, focus follows each step, and the run is recorded', async ({ page }) => {
  await page.goto('/cases/asb');
  const teaching = page.getByRole('heading', { name: 'Teaching points' });
  for (let step = 0; step < 8 && !(await teaching.isVisible()); step++) {
    await page.locator('section[aria-labelledby="node-h"] ul button').first().click();
    await expect(page.getByText(/^(Best choice|Acceptable|Low value|Potentially harmful)$/)).toBeVisible();
    await page.getByRole('button', { name: /Continue/ }).click();
    await expect(page.locator('#node-h')).toBeFocused();
  }
  await expect(teaching).toBeVisible();
  await expect(page.getByRole('button', { name: /Play again/ })).toBeVisible();
  await page.goto('/cases');
  await expect(page.getByText(/Best run \d+\/\d+ good decisions/)).toBeVisible();
});

test('practice quiz: ten questions with explained feedback', async ({ page }) => {
  await page.goto('/practice');
  await page.getByRole('button', { name: 'Start a quiz' }).click();
  await expect(page.getByText('Question 1 of 10')).toBeVisible();
  const option = page.locator('main ul li button').first();
  if (await option.isVisible()) {
    await option.click();
  } else {
    await page.getByLabel(/Your answer/).fill('50');
    await page.getByRole('button', { name: 'Check' }).click();
  }
  await expect(page.getByText(/^(Correct|Not quite)/).first()).toBeVisible();
  await page.getByRole('button', { name: /Next question/ }).click();
  await expect(page.getByText('Question 2 of 10')).toBeVisible();
});

test('calculation gym grades a generated problem', async ({ page }) => {
  await page.goto('/practice?mode=gym');
  await page.getByRole('button', { name: 'Start' }).click();
  const input = page.locator('main input[inputmode="decimal"]');
  await input.fill('1');
  await input.press('Enter');
  await expect(page.getByText(/^(Correct|Not quite)/).first()).toBeVisible();
});

test('pre-analytic detective: an answer is marked and explained', async ({ page }) => {
  await page.goto('/labs/preanalytic');
  await page.getByText('What explains these results?').waitFor();
  await page.locator('main ul.grid li button').first().click();
  await expect(page.getByText(/^(Correct|Not quite — it’s )/).first()).toBeVisible();
  await expect(page.getByRole('button', { name: /Next case/ })).toBeVisible();
});

test('completing a lesson shows on the course map', async ({ page }) => {
  await page.goto('/learn/base-rates');
  await page.getByRole('button', { name: /Mark lesson complete/ }).click();
  await page.goto('/learn');
  await expect(page.getByLabel('Completed', { exact: true })).toHaveCount(1);
});

test('theme choice persists across reloads', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/progress');
  await page.getByText('Dark', { exact: true }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
});

const legacy: Array<[string, RegExp]> = [
  ['/bayesian', /\/labs\/bayes$/],
  ['/fagan', /\/labs\/nomogram$/],
  ['/ppv-npv', /\/labs\/predictive-values$/],
  ['/modules/anything', /\/learn$/],
  ['/stewardship/case/old-id', /\/cases$/],
  ['/glossary', /\/reference#glossary$/],
];
for (const [from, to] of legacy) {
  test(`old link ${from} redirects`, async ({ page }) => {
    await page.goto(from);
    await expect(page).toHaveURL(to);
    await expect(page.locator('h1')).toHaveCount(1);
  });
}

test('the glossary link scrolls to the glossary', async ({ page }) => {
  await page.goto('/glossary');
  await expect(page.locator('#glossary')).toBeInViewport();
});

for (const path of ['/learn/nope', '/labs/nope', '/cases/nope', '/no/such/page']) {
  test(`unknown path ${path} shows a helpful 404`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
    await expect(page.getByRole('link', { name: /Learn|Home|course/i }).first()).toBeVisible();
  });
}
