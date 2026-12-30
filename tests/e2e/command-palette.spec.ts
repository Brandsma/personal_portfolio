import { test, expect, type Page } from '@playwright/test';

const palette = (page: Page) => page.locator('#palette');
const options = (page: Page) => palette(page).locator('[role="option"]:not([hidden])');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

for (const key of ['/', 'Control+k'])
  test(`${key} opens it with the box focused, Escape closes it`, async ({ page }) => {
    await expect(palette(page)).toBeHidden();
    await page.keyboard.press(key);
    await expect(palette(page)).toBeVisible();
    await expect(palette(page).locator('input')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(palette(page)).toBeHidden();
  });

test('a click on the backdrop closes it', async ({ page }) => {
  await page.keyboard.press('/');
  await page.mouse.click(5, 5);
  await expect(palette(page)).toBeHidden();
});

test('arrows move the selection and wrap around', async ({ page }) => {
  await page.keyboard.press('/');
  await expect(options(page).first()).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowDown');
  await expect(options(page).nth(1)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await expect(options(page).last()).toHaveAttribute('aria-selected', 'true');
});

test('typing narrows the list and Enter goes there', async ({ page }) => {
  await page.keyboard.press('/');
  await page.keyboard.type('scrlls');
  await expect(options(page)).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/work/dss-handwriting/');
});

test('stays closed while typing in the filter', async ({ page }) => {
  await page.locator('#filter-open').click();
  await page.keyboard.type('a/b');
  await expect(palette(page)).toBeHidden();
  await expect(page.locator('#filter-q')).toHaveValue('a/b');
});

test('Escape in the palette leaves an open filter alone', async ({ page }) => {
  await page.locator('#filter-open').click();
  await page.locator('#filter-close').focus();
  await page.keyboard.press('/');
  await page.keyboard.press('Escape');
  await expect(palette(page)).toBeHidden();
  await expect(page.locator('#filter')).toBeVisible();
});
