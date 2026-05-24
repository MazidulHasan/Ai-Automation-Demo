// tests/e2e/login-page/invalid-credentials-error.spec.js
const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login — negative scenarios', () => {
  test('should show error for unrecognised username and password combination', async ({ page, loginPage, loginData }) => {
    const { username, password, expectedError } = loginData.invalidCredentials.find(
      r => r.scenario === 'unrecognised username and password'
    );

    // 1. Navigate to https://www.saucedemo.com/
    await loginPage.goto();
    await expect(loginPage.errorBanner).not.toBeVisible();

    // 2. Enter "not_a_real_user" in the Username field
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
