// tests/e2e/login-page/empty-credentials-error.spec.js
const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login — negative scenarios', () => {
  test('should show error when both username and password are empty', async ({ page, loginPage, loginData }) => {
    const { expectedError } = loginData.emptyCredentials;

    // 1. Navigate to https://www.saucedemo.com/
    await loginPage.goto();
    await expect(loginPage.errorBanner).not.toBeVisible();

    // 2. Leave the Username field empty (no action required)

    // 3. Leave the Password field empty (no action required)

    // 4. Click the "Login" button
    await loginPage.clickLogin();
    await expect(loginPage.errorBanner).toBeVisible();
    await expect(loginPage.errorBanner).toContainText(expectedError);
    await expect(page).toHaveURL('https://www.saucedemo.com/');
  });
});
