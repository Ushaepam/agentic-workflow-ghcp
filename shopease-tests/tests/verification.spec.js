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

test('cart quantity updates and decrement removes the final item in memory', async ({ page }) => {
  await page.getByRole('button', { name: 'Add to Cart' }).first().click();
  await page.locator('#cartItemsList button').nth(1).click();
  await expect(page.locator('#cartCount')).toHaveText('2');
  await expect(page.locator('#cartTotal')).toHaveText('159.98');

  await page.reload();
  await expect(page.locator('#cartCount')).toHaveText('0');
  await page.getByRole('button', { name: 'Add to Cart' }).first().click();
  await page.getByRole('button', { name: 'Remove' }).click();
  await expect(page.locator('#cartCount')).toHaveText('0');
});

test('checkout exposes only transient labeled fields and a simple checkbox', async ({ page }) => {
  await page.getByRole('button', { name: 'Add to Cart' }).first().click();
  await page.getByRole('button', { name: 'Proceed to Checkout' }).click();

  await expect(page.getByRole('textbox', { name: 'Full Name' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Address' })).toBeVisible();
  const simulationCheckbox = page.getByRole('checkbox', { name: 'This is a simulated checkout' });
  await expect(simulationCheckbox).toBeVisible();
  const requests = [];
  page.on('request', request => requests.push(request.postData() || ''));
  await page.getByRole('textbox', { name: 'Full Name' }).fill('Sample Shopper');
  await page.getByRole('textbox', { name: 'Address' }).fill('100 Test Street');
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Complete Order' }).click();

  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('Sample Shopper');
  expect(requests.join('\n')).not.toContain('Sample Shopper');
  await expect(page.locator('#cartCount')).toHaveText('0');
});

test('checkout contains no card, payment-credential, or mock-token controls', async ({ page }) => {
  await page.getByRole('button', { name: 'Add to Cart' }).first().click();
  await page.getByRole('button', { name: 'Proceed to Checkout' }).click();

  const controlMetadata = await page.locator('#checkoutForm input, #checkoutForm textarea, #checkoutForm select, #checkoutForm button')
    .evaluateAll(controls => controls.map(control =>
      [
        Array.from(control.attributes, attribute => `${attribute.name}=${attribute.value}`).join(' '),
        control.labels ? Array.from(control.labels, label => label.textContent).join(' ') : '',
        control.textContent,
      ].join(' ')
    ).join('\n'));
  expect(controlMetadata).not.toMatch(/card|payment|credit|debit|cc.?number|cc.?csc|cvv|cvc|security.?code|token/i);
});

test('320px viewport keeps the header and search within the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });

  await expect(page.locator('.header-search')).toBeVisible();
  await expect(page.locator('#searchInput')).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    viewportWidth: document.documentElement.clientWidth,
    documentWidth: document.documentElement.scrollWidth,
  }));
  expect(dimensions.documentWidth).toBeLessThanOrEqual(dimensions.viewportWidth);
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

test('empty cart abort does not open checkout or show success', async ({ page }) => {
  await page.locator('#cartCountButton').click();
  await page.getByRole('button', { name: 'Proceed to Checkout' }).click();
  await expect(page.locator('#checkoutModal')).toHaveClass(/hidden/);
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
