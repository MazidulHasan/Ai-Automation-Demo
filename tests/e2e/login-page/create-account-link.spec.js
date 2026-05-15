// Login Page — Create New Account Link
// Verifies that clicking "Create new account" navigates to the signup page.

const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login Page — Create New Account Link', () => {
  test('should navigate to the signup page when the link is clicked', async ({ loginPage }) => {
    // 1. Navigate to login page and wait for form to be visible
    await loginPage.goto();

    // 2. Click the "Create new account" link
    await loginPage.clickCreateNewAccount();

    // 3. Verify navigation to the signup page
    await expect(loginPage.page).toHaveURL(/signup\.html/);
  });
});
