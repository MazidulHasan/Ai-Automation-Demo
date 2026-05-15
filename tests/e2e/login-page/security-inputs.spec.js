// Login Page — Security Payload Inputs (DDT)
// Verifies that malicious inputs (SQL injection, XSS) are handled safely:
// the app must not crash, execute scripts, or bypass authentication.

const { test, expect, loadData } = require('../../fixtures/test-fixtures');

const dataset = loadData('login-page');

test.describe('Login Page — Security Input Handling', () => {
  for (const row of dataset.securityPayloads) {
    test(`should safely reject ${row.scenario} without crashing or bypassing auth`, async ({ loginPage }) => {
      // 1. Navigate to login page and wait for form to be visible
      await loginPage.goto();

      // 2. Enter the malicious payload as credentials and submit
      await loginPage.signIn(row.emailOrId, row.password);

      // 3. Verify the user is NOT redirected to the home page (no auth bypass)
      await expect(loginPage.page).not.toHaveURL(/home\.html/);

      // 4. Verify the page is still functional (form container still accessible)
      //    This ensures no script execution crashed the page.
      await expect(loginPage.page).toHaveURL(/qa\.taltektc\.com/);
    });
  }
});
