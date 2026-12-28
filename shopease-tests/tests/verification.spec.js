const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.route('https://**/*', route => route.abort());
  await page.goto('/index.html');
});

test('category and partial search filters compose and show an empty state', async ({ page }) => {
  await page.getByRole('button', { name: 'Apparel' }).click();
  await page.locator('#searchInput').fill('back');
  await expect(page.locator('#productGrid h3')).toHaveText(['Minimalist Backpack']);

  await page.locator('#searchInput').fill('not-a-product');
  await expect(page.locator('#productGrid')).toContainText('No products found.');
});

test('cart survives reload and quantity decrement removes the final item', async ({ page }) => {
  await page.getByRole('button', { name: 'Add to Cart' }).first().click();
  await page.locator('#cartItemsList button').nth(1).click();
  await expect(page.locator('#cartCount')).toHaveText('2');
  await expect(page.locator('#cartTotal')).toHaveText('$159.98');

  await page.reload();
  await expect(page.locator('#cartCount')).toHaveText('2');
  await page.locator('#cartItemsList button').first().click();
  await page.locator('#cartItemsList button').first().click();
  await expect(page.locator('#cartCount')).toHaveText('0');
});

test('checkout exposes only the labeled mock token and keeps it transient', async ({ page }) => {
  await page.getByRole('button', { name: 'Add to Cart' }).first().click();
  await page.getByRole('button', { name: 'Proceed to Checkout' }).click();

  const mockToken = page.getByRole('textbox', { name: 'Mock checkout token' });
  await expect(mockToken).toBeVisible();
  const requests = [];
  page.on('request', request => requests.push(request.postData() || ''));
  await page.fill('input[placeholder="John Doe"]', 'Sample Shopper');
  await page.fill('textarea', '100 Test Street');
  await mockToken.fill('45456');
  await page.getByRole('button', { name: 'Complete Order' }).click();

  expect(await page.evaluate(() => localStorage.getItem('shopease_cart'))).not.toContain('45456');
  expect(requests.join('\n')).not.toContain('45456');
});

test('checkout rejects submission when required fields are missing', async ({ page }) => {
  await page.getByRole('button', { name: 'Add to Cart' }).first().click();
  await page.getByRole('button', { name: 'Proceed to Checkout' }).click();

  const formIsValid = await page.locator('#checkoutForm').evaluate(form => form.checkValidity());
  expect(formIsValid).toBe(false);
  await expect(page.locator('#checkoutModal')).not.toHaveClass(/hidden/);
});

test('checkout fields have programmatically associated labels', async ({ page }) => {
  await page.getByRole('button', { name: 'Add to Cart' }).first().click();
  await page.getByRole('button', { name: 'Proceed to Checkout' }).click();

  const unassociatedLabels = await page.locator('#checkoutForm label').evaluateAll(labels =>
    labels.filter(label => !label.htmlFor && !label.querySelector('input, textarea, select')).map(label => label.textContent.trim())
  );
  expect(unassociatedLabels).toEqual([]);
});

test('Local Storage write failure is surfaced without applying the cart action', async ({ page }) => {
  await page.addInitScript(() => {
    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function setItem(key, value) {
      if (key === 'shopease_cart') {
        throw new DOMException('Storage unavailable', 'QuotaExceededError');
      }
      return originalSetItem.call(this, key, value);
    };
  });
  await page.goto('/index.html');
  await page.getByRole('button', { name: 'Add to Cart' }).first().click();
  await expect(page.getByRole('alert')).toContainText(/storage|cart|persist/i);
  await expect(page.locator('#cartCount')).toHaveText('0');
});

test('Local Storage read failure is reported without crashing the page', async ({ page }) => {
  await page.addInitScript(() => {
    const originalGetItem = Storage.prototype.getItem;
    Storage.prototype.getItem = function getItem(key) {
      if (key === 'shopease_cart') {
        throw new DOMException('Storage unavailable', 'SecurityError');
      }
      return originalGetItem.call(this, key);
    };
  });
  await page.goto('/index.html');
  await expect(page.getByRole('alert')).toContainText(/storage|cart|persist/i);
});

test('page does not request third-party scripts or product assets', async ({ page }) => {
  const externalRequests = [];
  page.on('request', request => {
    if (new URL(request.url()).origin !== 'http://127.0.0.1:4173') {
      externalRequests.push(request.url());
    }
  });
  await page.goto('/index.html');
  expect(externalRequests).toEqual([]);
});

test('test server does not expose repository metadata', async ({ request }) => {
  const response = await request.get('/.git/config');
  expect(response.status()).toBe(404);
});

test('test server distinguishes missing files and unsupported methods', async ({ request }) => {
  const missingFile = await request.get('/not-a-real-application-file.txt');
  expect(missingFile.status()).toBe(404);

  const unsupportedMethod = await request.post('/index.html');
  expect(unsupportedMethod.status()).toBe(405);
  expect(unsupportedMethod.headers().allow).toBe('GET, HEAD');
});
