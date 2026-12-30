import { test, expect } from '@playwright/test';

const pages = [
  '/posts/living-cities/',
  '/posts/time-to-do-nothing-again/',
  '/posts/incentives-of-ai/',
  '/work/tether-art/',
  '/work/graphrag/',
  '/work/gamejam-projects/',
  '/work/dss-handwriting/',
  '/work/invertible-flows/',
];

for (const path of pages)
  test(`${path} renders and fits a 360 px screen`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    const response = await page.goto(path);
    expect(response!.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.prose')).not.toBeEmpty();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  });

test('unknown entries are a 404', async ({ page }) => {
  for (const path of ['/posts/nope/', '/work/nope/'])
    expect((await page.goto(path))!.status()).toBe(404);
});

test('newer and older follow the front page across both collections', async ({ page }) => {
  await page.goto('/');
  const hrefs = await page
    .locator('#entries a')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')!));
  await page.goto(hrefs[0]);
  await expect(page.locator('[data-nav="newer"]')).toHaveCount(0);
  await expect(page.locator('[data-nav="older"]')).toHaveAttribute('href', hrefs[1]);
  await page.keyboard.press('l');
  await expect(page).toHaveURL(hrefs[1]);
  await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL(hrefs[0]);
});

test('an image zooms on click and Escape closes it', async ({ page }) => {
  await page.goto('/posts/time-to-do-nothing-again/');
  const zoom = page.locator('#zoom');
  await page.locator('.prose img').first().click();
  await expect(zoom).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(zoom).toBeHidden();
  await expect(page).toHaveURL('/posts/time-to-do-nothing-again/');
});

test('code is highlighted, with its own colours per theme', async ({ page }) => {
  await page.goto('/work/invertible-flows/');
  const colours = () =>
    page
      .locator('.prose pre')
      .first()
      .locator('span')
      .evaluateAll((spans) => [...new Set(spans.map((s) => getComputedStyle(s).color))]);
  const light = await colours();
  expect(light.length).toBeGreaterThan(2);
  await page.locator('#theme-toggle').click();
  expect(await colours()).not.toEqual(light);
});

test.describe('sphere figure', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/work/invertible-flows/');
  });

  test('arrow keys move the sphere without leaving the page', async ({ page }) => {
    const sphere = page.locator('[data-sphere]');
    await expect(sphere).toHaveAttribute('cx', '400');
    await page.getByLabel('Position').press('ArrowRight');
    await expect(sphere).toHaveAttribute('cx', '401');
    await expect(page.locator('[data-out="x"]')).toHaveText('61 mm');
    await expect(page).toHaveURL('/work/invertible-flows/');
  });

  test('the mouse moves the sphere', async ({ page }) => {
    await page.getByLabel('Position').click({ position: { x: 20, y: 22 } });
    await expect(page.locator('[data-out="x"]')).toContainText('−');
  });
});

test.describe('sphere figure on a touch screen', () => {
  test.use({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true });

  test('a tap moves the sphere', async ({ page }) => {
    await page.goto('/work/invertible-flows/');
    await page.getByLabel('Position').tap({ position: { x: 20, y: 22 } });
    await expect(page.locator('[data-out="x"]')).toContainText('−');
  });
});
