import { test, expect } from '@playwright/test';

test('starts light, switches to dark, and remembers it', async ({ page }) => {
  const html = page.locator('html');
  await page.goto('/');
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Toggle dark theme' }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.goto('/about/');
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Toggle dark theme' }).click();
  await expect(html).toHaveAttribute('data-theme', 'light');
});
