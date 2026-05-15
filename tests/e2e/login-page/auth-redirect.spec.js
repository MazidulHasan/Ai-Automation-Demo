// Login Page — Already-Authenticated Auto-Redirect
// Verifies that a user who already has a valid auth token in localStorage
// is automatically redirected away from the login page without interaction.

const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login Page — Authenticated Auto-Redirect', () => {
  test('should redirect to home automatically when a valid auth token is present', async ({ loginPage }) => {
    // 1. Navigate to the origin so we can write to its localStorage
    await loginPage.page.goto('https://qa.taltektc.com/');

    // 2. Inject a simulated auth token into localStorage before the app bootstraps
    // The app checks for 'accessToken' in handleVisibilityChange
    await loginPage.injectLocalStorage('accessToken', 'mock-valid-token-12345');

    // 3. Reload the login page — the app should detect the token and redirect
    await loginPage.page.goto('https://qa.taltektc.com/');

    // 4. Verify that the app redirects away from the login page to the home page
    await expect(loginPage.page).toHaveURL(/home\.html/);
  });
});
