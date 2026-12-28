// tests/ecommerce.spec.js
const { test, expect } = require('@playwright/test');

// Helper to open the app before each test (update path to your local index.html or URL)
test.beforeEach(async ({ page }) => {
  await page.goto('file:///C:/Users/Usharani_Juvva/Downloads/Capstone%20Test%2024th%20Dec%202026/Index.html'); 
});

test('Test 1: Search for a product and verify results', async ({ page }) => {
  // Type into the search input
  const searchInput = page.locator('#searchInput');
  await searchInput.fill('Wireless Headphones');

  // Verify that the product is visible and incorrect products are filtered out
  const productTitle = page.locator('#productGrid h3');
  await expect(productTitle).toHaveText('Wireless Headphones');
  
  const productCount = await page.locator('#productGrid > div').count();
  expect(productCount).toBe(1);
});

test('Test 2: Add product to cart and verify cart count & total', async ({ page }) => {
  // Click "Add to Cart" on the first product
  const firstAddToCartBtn = page.locator('#productGrid button').first();
  await firstAddToCartBtn.click();

  // Verify cart count badge increments to 1
  const cartCount = page.locator('#cartCount');
  await expect(cartCount).toHaveText('1');

  // Verify cart drawer opened and total price is correct (e.g., $79.99 for headphones)
  const cartTotal = page.locator('#cartTotal');
  await expect(cartTotal).toHaveText('$79.99');
});

test('Test 3: Complete the checkout flow successfully', async ({ page }) => {
  // Add item to cart
  await page.locator('#productGrid button').first().click();

  // Click proceed to checkout in the cart drawer
  await page.click('text=Proceed to Checkout');

  // Fill out checkout form
  await page.fill('input[placeholder="John Doe"]', 'Jane Smith');
  await page.fill('textarea', '456 Test Avenue, Test City');
  await page.fill('input[placeholder="1234 5678 9012 3456"]', '4242 4242 4242 4242');

  // Handle browser alert dialog on successful form submission
  page.once('dialog', async dialog => {
    expect(dialog.message()).toContain('Order placed successfully');
    await dialog.accept();
  });

  // Submit checkout form
  await page.click('button:text("Complete Order")');

  // Verify cart is reset and badge goes back to 0
  await expect(page.locator('#cartCount')).toHaveText('0');
});