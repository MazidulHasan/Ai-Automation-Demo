// tests/e2e/login-page/wrong-password-error.spec.js
const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login — negative scenarios', () => {
  test('should show error when correct username is used with a wrong password', async ({ page, loginPage, loginData }) => {
    const { username, password, expectedError } = loginData.invalidCredentials.find(
      r => r.scenario === 'correct username with wrong password'
    );

    // 1. Navigate to https://www.saucedemo.com/
    await loginPage.goto();
    await expect(loginPage.errorBanner).not.toBeVisible();

    // 2. Enter "standard_user" in the Username field
    await loginPage.fillUsername(username);
    await expect(loginPage.usernameInput).toHaveValue(username);

    // 3. Enter "wrong_password" in the Password field
    await loginPage.fillPassword(password);

    // 4. Click the "Login" button
    await loginPage.clickLogin();
    await expect(loginPage.errorBanner).toBeVisible();
    await expect(loginPage.errorBanner).toContainText(expectedError);
    await expect(page).toHaveURL('https://www.saucedemo.com/');
  });
});
