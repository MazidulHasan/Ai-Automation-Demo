---
name: data-driven-testing
description: Project pattern for parameterising specs from JSON test data. Read before adding any spec with multiple input rows.
---

# Data-Driven Testing — project standard

## Rules

1. **Test data lives in `tests/data/<slug>.data.json`.** Never inline tabular data in a spec.
2. The JSON is an object keyed by scenario name; values are arrays of input rows.
3. Iterate rows with `for (const row of dataset) test(name, ...)` — **not** `test.describe.parallel.each` (we want clear test names in the report).
4. Each row must include a `scenario` field used in the test title.
5. Negative/positive cases share the same data file and are flagged with an `expectError` boolean.

## Data file

```json
// tests/data/login-page.data.json
{
  "validLogin": [
    { "scenario": "standard user",  "username": "standard_user", "password": "secret_sauce" },
    { "scenario": "admin user",     "username": "admin_user",    "password": "admin_pass" }
  ],
  "invalidLogin": [
    { "scenario": "wrong password", "username": "standard_user", "password": "wrongpass", "expectError": "Invalid credentials" },
    { "scenario": "empty username", "username": "",              "password": "x",          "expectError": "Username is required" }
  ]
}
```

## Spec template

```js
const { test, expect } = require('../../fixtures/test-fixtures');
const { loadData } = require('../../utils/data-loader');

const data = loadData('login-page');

test.describe('Login — valid credentials', () => {
  for (const row of data.validLogin) {
    test(`should sign in (${row.scenario})`, async ({ page, loginPage }) => {
      // 1. Navigate to login
      await loginPage.goto();
      // 2. Submit credentials
      await loginPage.signIn(row.username, row.password);
      // 3. Verify dashboard
      await expect(page).toHaveURL(/\/dashboard/);
    });
  }
});

test.describe('Login — invalid credentials', () => {
  for (const row of data.invalidLogin) {
    test(`should reject (${row.scenario})`, async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.signIn(row.username, row.password);
      await expect(loginPage.errorBanner).toContainText(row.expectError);
    });
  }
});
```

## Anti-patterns

- Inline arrays of credentials in spec files.
- A `test.each([...])` block with anonymous rows (hard to spot in the report).
- Secrets committed to the JSON file — use `process.env` instead, surfaced via a fixture.
