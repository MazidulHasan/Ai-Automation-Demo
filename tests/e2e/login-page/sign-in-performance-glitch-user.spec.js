// tests/e2e/login-page/sign-in-performance-glitch-user.spec.js
const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login — happy path', () => {
  test('should sign in with performance_glitch_user and land on inventory', async ({ page, loginPage, loginData }) => {
    const { username, password } = loginData.validCredentials.find(r => r.scenario === 'performance_glitch_user');

    // 1. Navigate to https://www.saucedemo.com/
    await loginPage.goto();
    await expect(loginPage.usernameInput).toBeVisible();

    // 2. Enter "performance_glitch_user" in the Username field
    await loginPage.fillUsername(username);
    await expect(loginPage.usernameInput).toHaveValue(username);

    // 3. Enter "secret_sauce" in the Password field
    await loginPage.fillPassword(password);

    // 4. Click the "Login" button and wait up to 10 seconds for navigation
    await loginPage.clickLogin();
    await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html', { timeout: 10000 });
  });
});
