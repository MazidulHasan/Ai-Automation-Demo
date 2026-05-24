// tests/e2e/login-page/sign-in-problem-user.spec.js
const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login — happy path', () => {
  test('should sign in with problem_user credentials and land on inventory', async ({ page, loginPage, loginData }) => {
    const { username, password } = loginData.validCredentials.find(r => r.scenario === 'problem_user');

    // 1. Navigate to https://www.saucedemo.com/
    await loginPage.goto();
    await expect(loginPage.usernameInput).toBeVisible();

    // 2. Enter "problem_user" in the Username field
    await loginPage.fillUsername(username);
    await expect(loginPage.usernameInput).toHaveValue(username);

    // 3. Enter "secret_sauce" in the Password field
    await loginPage.fillPassword(password);

    // 4. Click the "Login" button
    await loginPage.clickLogin();
    await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');
  });
});
