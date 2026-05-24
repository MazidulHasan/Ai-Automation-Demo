// tests/e2e/login-page/empty-password-error.spec.js
const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login — negative scenarios', () => {
  test('should show error when username is provided but password is empty', async ({ page, loginPage, loginData }) => {
    const { username, expectedError } = loginData.emptyPassword;

    // 1. Navigate to https://www.saucedemo.com/
    await loginPage.goto();
    await expect(loginPage.errorBanner).not.toBeVisible();

    // 2. Enter "standard_user" in the Username field
    await loginPage.fillUsername(username);
    await expect(loginPage.usernameInput).toHaveValue(username);

    // 3. Leave the Password field empty (no action required)

    // 4. Click the "Login" button
    await loginPage.clickLogin();
    await expect(loginPage.errorBanner).toBeVisible();
    await expect(loginPage.errorBanner).toContainText(expectedError);
    await expect(page).toHaveURL('https://www.saucedemo.com/');
  });
});
