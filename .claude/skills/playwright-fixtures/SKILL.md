---
name: playwright-fixtures
description: Custom-fixture pattern used by every spec. Read before creating a spec or extending tests/fixtures/test-fixtures.js.
---

# Playwright fixtures — project standard

## Rules

1. **Specs import `test` and `expect` from `tests/fixtures/test-fixtures.js`** — never directly from `@playwright/test`.
2. Fixtures inject **page objects** and **test data** so specs are pure scenarios.
3. Each new feature adds its page-object fixture in one place (`test-fixtures.js`) — never sprinkled per spec.
4. Worker-scoped fixtures (`{ scope: 'worker' }`) only for things that genuinely outlive a single test (e.g. an auth token); page-objects are test-scoped.
5. Sensitive data comes from `process.env.*`, surfaced through a `testUser` fixture — never inline.

## Template

```js
// tests/fixtures/test-fixtures.js
const base = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { loadData } = require('../utils/data-loader');

const test = base.test.extend({
  loginPage: async ({ page }, use) => { await use(new LoginPage(page)); },

  testUser: async ({}, use) => {
    await use({
      username: process.env.QA_USER || 'demo@taltektc.com',
      password: process.env.QA_PASS || 'changeme',
    });
  },

  loginData: async ({}, use) => { await use(loadData('login-page')); },
});

module.exports = { test, expect: base.expect };
```

## Spec usage

```js
// tests/e2e/login-page/valid-login.spec.js
const { test, expect } = require('../../fixtures/test-fixtures');

test('should sign in with valid credentials', async ({ page, loginPage, testUser }) => {
  // 1. Navigate to the login page
  await loginPage.goto();
  // 2. Enter valid credentials and submit
  await loginPage.signIn(testUser.username, testUser.password);
  // 3. Verify the dashboard renders
  await expect(page).toHaveURL(/\/dashboard/);
});
```

## Anti-patterns

- `const { test } = require('@playwright/test')` — wrong import.
- Re-instantiating a page object inside the spec body.
- Hardcoding credentials in a fixture.
