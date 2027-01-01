import { expect, test } from '@playwright/test';

test('shop opens and shows products', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/Toolshop/);
  await expect(page.getByTestId('product-name').first()).toBeVisible();
});