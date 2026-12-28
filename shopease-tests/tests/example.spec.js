const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.route('https://**/*', route => route.abort());
  await page.goto('/index.html');
});

test('ShopEase displays all sample catalog categories', async ({ page }) => {
  await expect(page).toHaveTitle('ShopEase - Simple E-Commerce');
  await expect(page.locator('#productGrid h3')).toHaveCount(6);
  await expect(page.getByRole('button', { name: 'Electronics' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Apparel' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Home' })).toBeVisible();
});
