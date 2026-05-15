// Login Page — Invalid Credentials (DDT)
// Verifies that appropriate error messages appear for each invalid-credential row.

const { test, expect, loadData } = require('../../fixtures/test-fixtures');

const dataset = loadData('login-page');

test.describe('Login Page — Invalid Credentials', () => {
  for (const row of dataset.invalidCredentials) {
    test(`should show error when ${row.scenario}`, async ({ loginPage }) => {
      // 1. Navigate to login page and wait for form to be visible
      await loginPage.goto();

      // 2. Enter invalid credentials and submit
      await loginPage.signIn(row.emailOrId, row.password);

      // 3. Verify that an error message is displayed
      await expect(loginPage.getErrorMessage()).toBeVisible();

      // 4. Verify the error message text (null expectedError means text is unknown)
      if (row.expectedError !== null) {
        await expect(loginPage.getErrorMessage()).toContainText(row.expectedError);
      } else {
        // Wrong-password scenario: error text is not predetermined — assert non-empty
        await expect(loginPage.getErrorMessage()).not.toBeEmpty();
      }
    });
  }
});
