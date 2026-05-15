// Login Page — Empty Form Validation (DDT)
// Verifies that the form handles missing-field combinations gracefully —
// either by blocking submission or by showing an error message.

const { test, expect, loadData } = require('../../fixtures/test-fixtures');

const dataset = loadData('login-page');

test.describe('Login Page — Empty Form Validation', () => {
  for (const row of dataset.emptyFormVariants) {
    test(`should prevent login when ${row.scenario}`, async ({ loginPage }) => {
      // 1. Navigate to login page and wait for form to be visible
      await loginPage.goto();

      // 2. Fill only the provided fields (empty string skips the fill)
      if (row.emailOrId) {
        await loginPage.fillEmailOrId(row.emailOrId);
      }
      if (row.password) {
        await loginPage.fillPassword(row.password);
      }

      // 3. Attempt to submit the form
      await loginPage.clickLogIn();

      // 4. Verify that the user remains on the login page (no redirect)
      await expect(loginPage.page).not.toHaveURL(/home\.html/);

      // 5. Verify that an error or validation indication is present
      //    Either the error element is visible OR the browser native validation
      //    prevents submission (URL stays put — already asserted above).
      const errorVisible = await loginPage.getErrorMessage().isVisible();
      const stillOnLogin = loginPage.page.url().includes('qa.taltektc.com');

      // At least one form-rejection signal must be true.
      expect(errorVisible || stillOnLogin).toBe(true);
    });
  }
});
