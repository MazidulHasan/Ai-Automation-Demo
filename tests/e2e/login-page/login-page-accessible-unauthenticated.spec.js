// tests/e2e/login-page/login-page-accessible-unauthenticated.spec.js
const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login — edge cases', () => {
  test('should be accessible directly without prior authentication', async ({ page, loginPage }) => {
    // 1. Open a new browser context (no cookies or session storage) and navigate to https://www.saucedemo.com/
    // The loginPage fixture always starts from a clean, unauthenticated page context.
    await loginPage.goto();

    // Verify the login page is displayed with all expected elements — no redirect occurs
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
    await expect(page).toHaveURL('https://www.saucedemo.com/');
  });
});
