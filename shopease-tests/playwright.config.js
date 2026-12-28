// playwright.config.js
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 30 * 1000,
  use: {
    // Replace with your local file path (e.g., 'file:///C:/path/to/index.html') 
    // or your live GitHub Pages/Netlify URL once deployed.
    baseURL: 'file:///C:\Users\Usharani_Juvva\Downloads\Capstone Test 24th Dec 2026\Index.html', 
    headless: false, // Set to true if you want tests to run in the background
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium' },
    },
  ],
});