// tests/e2e/login-page/username-with-whitespace.spec.js
const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login — edge cases', () => {
  test('should show error when username has leading/trailing whitespace that prevents auth', async ({ page, loginPage, loginData }) => {
    const { username, password, expectedError } = loginData.whitespaceUsername;

    // 1. Navigate to https://www.saucedemo.com/
    await loginPage.goto();
    await expect(loginPage.usernameInput).toBeVisible();

    // 2. Enter "  standard_user  " (with surrounding spaces) in the Username field
    await loginPage.fillUsername(username);
    await expect(loginPage.usernameInput).toHaveValue(username);

    // 3. Enter "secret_sauce" in the Password field
    await loginPage.fillPassword(password);

    // 4. Click the "Login" button
    await loginPage.clickLogin();
    await expect(loginPage.errorBanner).toBeVisible();
    await expect(loginPage.errorBanner).toContainText(expectedError);
    await expect(page).toHaveURL('https://www.saucedemo.com/');
  });
});
