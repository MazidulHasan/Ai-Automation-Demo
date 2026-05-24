// tests/e2e/login-page/password-field-masked.spec.js
const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login — edge cases', () => {
  test('should mask input characters in the password field', async ({ loginPage, loginData }) => {
    const { password } = loginData.standardUser;

    // 1. Navigate to https://www.saucedemo.com/
    await loginPage.goto();
    await expect(loginPage.passwordInput).toBeVisible();

    // 2. Click the Password field and enter "secret_sauce"
    await loginPage.fillPassword(password);

    // Verify the typed characters are masked (type="password" attribute is set)
    const inputType = await loginPage.getPasswordInputType();
    expect(inputType).toBe('password');
  });
});
