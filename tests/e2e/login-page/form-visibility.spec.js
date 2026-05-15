// Login Page — Form Visibility
// Verifies that the login form container (initially hidden via Bootstrap d-none)
// becomes visible after the page's handleVisibilityChange event fires,
// and that all key interactive elements are present.

const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login Page — Form Visibility', () => {
  test('should display the form container after page load completes', async ({ loginPage }) => {
    // 1. Navigate to login page — goto() already waits for the form to be visible
    await loginPage.goto();

    // 2. Verify the form container is visible (d-none class has been removed)
    await expect(loginPage.getFormContainer()).toBeVisible();
  });

  test('should show the Log In button inside the visible form', async ({ loginPage }) => {
    // 1. Navigate to login page and wait for form to be visible
    await loginPage.goto();

    // 2. Verify the form container is visible (d-none class has been removed)
    await expect(loginPage.getFormContainer()).toBeVisible();

    // 3. Verify the Log In submit button is present and visible within the form
    await expect(loginPage.getLogInButton()).toBeVisible();
  });
});
