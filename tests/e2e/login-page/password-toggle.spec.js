// Login Page — Password Show/Hide Toggle
// Verifies that clicking the eye icon switches the password input
// between type="password" and type="text".

const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login Page — Password Visibility Toggle', () => {
  test('should reveal password text when toggle icon is clicked once', async ({ loginPage }) => {
    // 1. Navigate to login page and wait for form to be visible
    await loginPage.goto();

    // 2. Type a password so there is content to show/hide
    await loginPage.fillPassword('changeme');

    // 3. Confirm initial type is "password" (masked)
    expect(await loginPage.getPasswordInputType()).toBe('password');

    // 4. Click the toggle icon to reveal the password
    await loginPage.togglePasswordVisibility();

    // 5. Confirm type has switched to "text" (revealed)
    expect(await loginPage.getPasswordInputType()).toBe('text');
  });

  test('should mask password again when toggle icon is clicked a second time', async ({ loginPage }) => {
    // 1. Navigate to login page and wait for form to be visible
    await loginPage.goto();

    // 2. Type a password
    await loginPage.fillPassword('changeme');

    // 3. Click once to reveal
    await loginPage.togglePasswordVisibility();
    expect(await loginPage.getPasswordInputType()).toBe('text');

    // 4. Click again to re-mask
    await loginPage.togglePasswordVisibility();

    // 5. Confirm type is back to "password"
    expect(await loginPage.getPasswordInputType()).toBe('password');
  });
});
