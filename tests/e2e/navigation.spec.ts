import { test, expect } from '@playwright/test';

test('the bar links home and to about, and marks the current page', async ({ page }) => {
  await page.goto('/about/');
  await expect(page.locator('.brand')).toHaveAttribute('href', '/');
  await expect(page.locator('.bar nav a')).toHaveAttribute('aria-current', 'page');
  await page.locator('.brand').click();
  await expect(page).toHaveURL('/');
  await expect(page.locator('.bar nav a')).not.toHaveAttribute('aria-current');
});

test('the archive groups everything by year', async ({ page }) => {
  await page.goto('/');
  const total = await page.locator('#entries li').count();
  await page.getByRole('link', { name: 'full archive' }).click();
  await expect(page).toHaveURL('/archive/');
  await expect(page.locator('main li')).toHaveCount(total);
  const years = await page.locator('main h2').allTextContents();
  expect(years).toEqual([...years].sort().reverse());
  await expect(page.locator('.head')).toContainText(
    `${total} things, ${years.at(-1)} to ${years[0]}`,
  );
});

for (const old of ['/posts/', '/work/'])
  test(`${old} redirects to the archive`, async ({ page }) => {
    await page.route('https://abebrandsma.com/**', (route) =>
      route.fulfill({ body: 'production' }),
    );
    await page.goto(old);
    await expect(page).toHaveURL('https://abebrandsma.com/archive/');
  });

test('the feed lists every entry', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('link[type="application/rss+xml"]').getAttribute('href');
  const feed = await (await request.get(href!)).text();
  expect(feed.match(/<item>/g)).toHaveLength(await page.locator('#entries li').count());
});
