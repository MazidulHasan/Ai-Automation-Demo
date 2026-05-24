// tests/e2e/login-page/error-input-visual-state.spec.js
const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login — edge cases', () => {
  test('should show visual error state (error CSS class) on input fields after failed login', async ({ loginPage, loginData }) => {
    const { username, password } = loginData.badCredentials;

    // 1. Navigate to https://www.saucedemo.com/
    await loginPage.goto();
    await expect(loginPage.usernameInput).toBeVisible();

    // 2. Enter "bad_user" in the Username field
    await loginPage.fillUsername(username);
    await expect(loginPage.usernameInput).toHaveValue(username);

    // 3. Enter "bad_pass" in the Password field
    await loginPage.fillPassword(password);

    // 4. Click the "Login" button
    await loginPage.clickLogin();
    await expect(loginPage.errorBanner).toBeVisible();

    // Both Username and Password inputs should have the "error" CSS class (red border)
    const usernameClass = await loginPage.getUsernameInputClass();
    const passwordClass = await loginPage.getPasswordInputClass();
    expect(usernameClass).toContain('error');
    expect(passwordClass).toContain('error');
  });
});
