// Login Page — Forgot Password Link
// Verifies that clicking "Forgot password?" navigates to the password-reset page.

const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login Page — Forgot Password Link', () => {
  test('should navigate to the forgot-password page when the link is clicked', async ({ loginPage }) => {
    // 1. Navigate to login page and wait for form to be visible
    await loginPage.goto();

    // 2. Click the "Forgot password?" link
    await loginPage.clickForgotPassword();

    // 3. Verify navigation to the forget_password page
    await expect(loginPage.page).toHaveURL(/forget_password\.html/);
  });
});
