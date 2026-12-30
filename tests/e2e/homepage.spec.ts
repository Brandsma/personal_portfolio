import { test, expect } from '@playwright/test';

const ENTRIES = 8;

test.describe('Front page', () => {
  test('has a title, a heading and the intro line', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Abe Brandsma');
    await expect(page.locator('h1')).toHaveText('Abe Brandsma');
    await expect(page.locator('.intro')).toContainText('AI Research Engineer and Enthusiast');
  });

  test('lists essays and projects together, newest first', async ({ page }) => {
    await page.goto('/');
    const hrefs = await page
      .locator('#entries a')
      .evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    expect(hrefs.length).toBeGreaterThanOrEqual(ENTRIES);
    expect(hrefs.slice(-ENTRIES)).toEqual([
      '/posts/living-cities/',
      '/work/graphrag/',
      '/posts/time-to-do-nothing-again/',
      '/work/tether-art/',
      '/posts/incentives-of-ai/',
      '/work/gamejam-projects/',
      '/work/invertible-flows/',
      '/work/dss-handwriting/',
    ]);
  });

  test('j and k move through the titles and Enter opens one', async ({ page }) => {
    await page.goto('/');
    const links = page.locator('#entries a');
    await page.keyboard.press('j');
    await expect(links.nth(0)).toBeFocused();
    await page.keyboard.press('j');
    await expect(links.nth(1)).toBeFocused();
    await page.keyboard.press('k');
    await expect(links.nth(0)).toBeFocused();
    const href = await links.nth(0).getAttribute('href');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(href!);
  });
});

test.describe('Hotkey hint', () => {
  test('shows with a keyboard', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.keys')).toHaveText(/j k move · enter open · \/ search/);
  });

  test.describe('on a touch screen', () => {
    test.use({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true });

    test('is hidden', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('.keys')).toBeHidden();
    });
  });
});

test.describe('Without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the list is readable and dead controls are gone', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#entries li').first()).toBeVisible();
    await expect(page.locator('#filter-open')).toBeHidden();
    await expect(page.locator('#theme-toggle')).toBeHidden();
    await expect(page.locator('.keys')).toBeHidden();
    await page.goto('/archive/');
    expect(await page.locator('main li').count()).toBeGreaterThanOrEqual(ENTRIES);
  });
});
