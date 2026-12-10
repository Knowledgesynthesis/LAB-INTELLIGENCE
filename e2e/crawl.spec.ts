import { expect, test, type Page } from '@playwright/test';
import { cases, labs, lessons, routes } from './routes';

/** Collects console errors and warnings, and uncaught exceptions, for the life of a page. */
function watchConsole(page: Page) {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') problems.push(`${m.type()}: ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  return problems;
}

for (const route of routes) {
  test(`renders ${route} cleanly`, async ({ page }) => {
    const problems = watchConsole(page);
    await page.goto(route);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('main')).toBeVisible();
    await page.waitForLoadState('networkidle');
    expect(await page.title()).toMatch(/Lab Intelligence/);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, 'horizontal overflow in px').toBeLessThanOrEqual(1);
    expect(problems).toEqual([]);
  });
}

test('the route list covers every lesson, lab and case linked from the index pages', async ({ page }) => {
  const linked = async (path: string, prefix: string) => {
    await page.goto(path);
    await expect(page.locator('h1')).toHaveCount(1);
    const hrefs = await page.locator(`main a[href^="${prefix}"]`).evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''));
    return [...new Set(hrefs.map((h) => h.slice(prefix.length).split(/[?#]/)[0]).filter(Boolean))].sort();
  };
  expect(await linked('/learn', '/learn/')).toEqual([...lessons].sort());
  expect(await linked('/labs', '/labs/')).toEqual([...labs].sort());
  expect(await linked('/cases', '/cases/')).toEqual([...cases].sort());
});

test('internal links on every page resolve to a real page', async ({ page }) => {
  test.setTimeout(180_000);
  const seen = new Set<string>();
  for (const route of routes.filter((r) => r !== '/no-such-page')) {
    await page.goto(route);
    await expect(page.locator('h1')).toHaveCount(1);
    const hrefs = await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''));
    for (const h of hrefs) seen.add(h.split('#')[0] || '/');
  }
  for (const href of seen) {
    await page.goto(href);
    await expect(page.locator('h1'), href).toHaveCount(1);
    await expect(page.locator('h1'), href).not.toHaveText('Page not found');
  }
});
