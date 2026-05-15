// Login Page — Happy Path
// Covers login with valid credentials. Email login uses QA_USER + QA_PASS env vars.
// Student-ID login is marked fixme until a QA_STUDENT_ID env var is configured.

const { test, expect } = require('../../fixtures/test-fixtures');

test.describe('Login Page — Happy Path', () => {
  test('should redirect to home when valid email login', async ({ loginPage, testUser }) => {
    // Skip when env vars are not set to avoid false failures in CI
    test.skip(!process.env.QA_USER, 'QA_USER env var not set — configure real credentials to run this test');

    // 1. Navigate to login page and wait for form to be visible
    await loginPage.goto();

    // 2. Enter valid email credentials and submit
    await loginPage.signIn(testUser.username, testUser.password);

    // 3. Verify redirect to the authenticated home page
    await expect(loginPage.page).toHaveURL(/home\.html/);
  });

  test.fixme('should redirect to home when valid student ID login', async ({ loginPage }) => {
    // Requires a known student ID — set QA_STUDENT_ID + QA_PASS env vars when available
    await loginPage.goto();
    await loginPage.signIn(process.env.QA_STUDENT_ID, process.env.QA_PASS);
    await expect(loginPage.page).toHaveURL(/home\.html/);
  });
});
