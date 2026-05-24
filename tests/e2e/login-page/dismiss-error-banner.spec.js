// tests/e2e/login-page/dismiss-error-banner.spec.js
const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login — error dismissal', () => {
  test('should dismiss error banner using the close button', async ({ loginPage, loginData }) => {
    const { username, password, expectedError } = loginData.dismissError;

    // 1. Navigate to https://www.saucedemo.com/
    await loginPage.goto();
    await expect(loginPage.errorBanner).not.toBeVisible();

    // 2. Enter "invalid_user" in the Username field
    await loginPage.fillUsername(username);
    await expect(loginPage.usernameInput).toHaveValue(username);

    // 3. Enter "wrong_password" in the Password field
    await loginPage.fillPassword(password);

    // 4. Click the "Login" button
    await loginPage.clickLogin();
    await expect(loginPage.errorBanner).toBeVisible();
    await expect(loginPage.errorBanner).toContainText(expectedError);

    // 5. Click the close (X) button inside the error banner
    await loginPage.dismissError();
    await expect(loginPage.errorBanner).not.toBeVisible();
    await expect(loginPage.usernameInput).toBeVisible();
  });
});
