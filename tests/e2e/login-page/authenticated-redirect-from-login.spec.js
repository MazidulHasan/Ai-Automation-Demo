// tests/e2e/login-page/authenticated-redirect-from-login.spec.js
const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login — edge cases', () => {
  // FIXME: saucedemo.com does not redirect authenticated users away from the login page;
  // navigating to '/' always renders the login form regardless of session state.
  // This test encodes a redirect behaviour the application does not implement.
  test.fixme('should keep authenticated user on inventory when navigating back to login page', async ({ page, loginPage, loginData }) => {
    const { username, password } = loginData.standardUser;

    // 1. Navigate to https://www.saucedemo.com/
    await loginPage.goto();
    await expect(loginPage.usernameInput).toBeVisible();

    // 2. Enter "standard_user" in the Username field
    await loginPage.fillUsername(username);
    await expect(loginPage.usernameInput).toHaveValue(username);

    // 3. Enter "secret_sauce" in the Password field
    await loginPage.fillPassword(password);

    // 4. Click the "Login" button
    await loginPage.clickLogin();
    await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');

    // 5. Navigate the browser back to https://www.saucedemo.com/
    await loginPage.goto();

    // The application should keep the user on inventory or redirect back (session preserved)
    await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');
  });
});
