// tests/e2e/login-page/sign-in-standard-user.spec.js
const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login — happy path', () => {
  test('should sign in with standard_user credentials and land on inventory', async ({ page, loginPage, loginData }) => {
    const { username, password } = loginData.validCredentials.find(r => r.scenario === 'standard_user');

    // 1. Navigate to https://www.saucedemo.com/
    await loginPage.goto();
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();

    // 2. Enter username in the Username field
    await loginPage.fillUsername(username);
    await expect(loginPage.usernameInput).toHaveValue(username);

    // 3. Enter password in the Password field
    await loginPage.fillPassword(password);

    // 4. Click the "Login" button
    await loginPage.clickLogin();
    await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');
  });
});
