import { test, expect, type Page } from '@playwright/test';

const rows = (page: Page) => page.locator('#entries li:not([hidden])');
const query = (page: Page) => page.getByLabel('Filter', { exact: true }).and(page.locator('input'));
const count = (page: Page) => page.locator('#filter-count');
const tagsButton = (page: Page) => page.locator('#filter-tags');
const menu = (page: Page) => page.locator('#filter-menu');
const openButton = (page: Page) => page.locator('#filter-open');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('closed: only the button shows', async ({ page }) => {
  await expect(openButton(page)).toBeVisible();
  await expect(page.locator('#filter')).toBeHidden();
});

test.describe('open', () => {
  test.beforeEach(async ({ page }) => {
    await openButton(page).press('Enter');
  });

  test('open: controls replace the button and the box has focus', async ({ page }) => {
    await expect(openButton(page)).toBeHidden();
    await expect(query(page)).toBeFocused();
    await expect(tagsButton(page)).toHaveText('tags');
    await expect(count(page)).toBeEmpty();
  });

  test('search: matches fuzzily and keeps the order', async ({ page }) => {
    await page.keyboard.type('grphrag');
    await expect(rows(page)).toHaveCount(1);
    await expect(rows(page)).toContainText('GraphRAG');

    await query(page).fill('essay');
    const titles = await rows(page).locator('a').allTextContents();
    expect(titles.slice(-2)).toEqual(['Time to do nothing again', 'Will you listen, friend?']);
  });

  test('tags: sorted by count then name, and several narrow the result', async ({ page }) => {
    await tagsButton(page).click();
    const tags = await menu(page)
      .locator('label')
      .evaluateAll((labels) =>
        labels.map((l) => ({
          name: l.children[1].textContent!,
          count: Number(l.children[2].textContent),
        })),
      );
    const sorted = [...tags].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    expect(tags).toEqual(sorted);

    await menu(page).getByLabel('open source').check();
    await expect(tagsButton(page)).toHaveText('tags (1)');
    const one = await rows(page).count();
    await menu(page).getByLabel('p2p').check();
    await expect(tagsButton(page)).toHaveText('tags (2)');
    await expect(rows(page)).toHaveCount(1);
    expect(one).toBeGreaterThan(1);
  });

  test('active: shows the count and renumbers from 1', async ({ page }) => {
    const total = await page.locator('#entries li').count();
    await page.keyboard.type('academic');
    await expect(count(page)).toHaveText(`2 of ${total}`);
    await expect(count(page)).toHaveAttribute('aria-live', 'polite');
    expect(await rows(page).locator('.rank').allTextContents()).toEqual(['1.', '2.']);
  });

  test('no result: says so in place of the list', async ({ page }) => {
    await page.keyboard.type('zzzz');
    await expect(rows(page)).toHaveCount(0);
    await expect(page.getByText('Nothing matches.')).toBeVisible();
  });

  test('close: clears everything and returns focus', async ({ page }) => {
    const total = await page.locator('#entries li').count();
    await page.keyboard.type('vision');
    await tagsButton(page).click();
    await menu(page).getByLabel('vision').check();
    await expect(rows(page)).toHaveCount(1);
    await page.locator('#filter-close').click();
    await expect(rows(page)).toHaveCount(Math.min(total, 10));
    await expect(openButton(page)).toBeFocused();
    await openButton(page).click();
    await expect(query(page)).toHaveValue('');
    await expect(tagsButton(page)).toHaveText('tags');
    await expect(menu(page)).toBeHidden();
  });

  test('Escape closes the tag menu first, then the filter', async ({ page }) => {
    await tagsButton(page).press('Enter');
    await expect(menu(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu(page)).toBeHidden();
    await expect(tagsButton(page)).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#filter')).toBeHidden();
    await expect(openButton(page)).toBeFocused();
  });

  test('a click outside closes the tag menu and keeps the filter', async ({ page }) => {
    await tagsButton(page).click();
    await page.locator('.intro').click();
    await expect(menu(page)).toBeHidden();
    await expect(page.locator('#filter')).toBeVisible();
  });
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true });

  test('controls are at least 44 px high and the menu aligns left', async ({ page }) => {
    await openButton(page).tap();
    await tagsButton(page).tap();
    for (const control of [
      query(page),
      tagsButton(page),
      page.locator('#filter-close'),
      menu(page).locator('label').first(),
    ])
      expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const [button, list] = [await tagsButton(page).boundingBox(), await menu(page).boundingBox()];
    expect(list!.x).toBe(button!.x);
    expect(list!.width).toBe(210);
    expect(list!.height).toBeLessThanOrEqual(280);
  });
});
