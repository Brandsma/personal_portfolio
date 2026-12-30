import { test, expect, type Page } from '@playwright/test';

/**
 * The front page and the archive grow with every entry, so only their stable top
 * is compared. Post pages have fixed content and are compared in full, minus the
 * newer/older links, which change when something is published next to them.
 */
async function open(page: Page, path: string) {
  await page.goto(path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
}

async function topThrough(page: Page, selector: string) {
  const box = (await page.locator(selector).boundingBox())!;
  return { x: 0, y: 0, width: page.viewportSize()!.width, height: Math.ceil(box.y + box.height) };
}

test.describe('Visual Regression', () => {
  test('front page desktop', async ({ page }) => {
    await open(page, '/');
    await expect(page).toHaveScreenshot('homepage-desktop.png', {
      clip: await topThrough(page, '.filter'),
    });
  });

  test('front page mobile, dark, filter open', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('portfolio_theme', 'dark'));
    await page.setViewportSize({ width: 390, height: 800 });
    await open(page, '/');
    await page.locator('#filter-open').click();
    await expect(page).toHaveScreenshot('homepage-mobile-dark.png', {
      clip: await topThrough(page, '.filter'),
    });
  });

  test('archive', async ({ page }) => {
    await open(page, '/archive/');
    await expect(page).toHaveScreenshot('archive.png', {
      clip: await topThrough(page, 'main h2 >> nth=0'),
      mask: [page.locator('.head .meta')],
    });
  });

  test('about', async ({ page }) => {
    await open(page, '/about/');
    await expect(page).toHaveScreenshot('about.png', { fullPage: true });
  });

  for (const path of ['/posts/incentives-of-ai/', '/work/dss-handwriting/'])
    test(path, async ({ page }) => {
      await open(page, path);
      await expect(page).toHaveScreenshot(`${path.split('/')[2]}.png`, {
        fullPage: true,
        mask: [page.locator('main nav')],
        maxDiffPixelRatio: 0.002,
      });
    });

  test('sphere figure', async ({ page }) => {
    await open(page, '/work/invertible-flows/');
    await expect(page.locator('lateral-line-sim')).toHaveScreenshot('sphere-figure.png');
  });
});
