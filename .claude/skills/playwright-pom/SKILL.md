---
name: playwright-pom
description: Rules and templates for writing Page Object Model classes in this Playwright project. Read before creating or editing any file under tests/pages/ or any spec that touches a page object.
---

# Playwright POM — project standard

## Rules

1. **One class per page or significant component.** Files live in `tests/pages/<Feature>Page.js` (PascalCase, ending in `Page`).
2. **Extend `BasePage`** — never construct page objects from scratch.
3. **Locators are defined exactly once** in the constructor. Never re-declare them inside methods. Never let a spec call `page.locator()` / `page.getBy*()` directly.
4. **Use user-first locators** in this priority order: `getByRole` → `getByLabel` → `getByPlaceholder` → `getByText`/`getByAltText`/`getByTitle` → `getByTestId` → CSS/XPath (last resort, must carry `// FIXME: brittle` comment).
5. **Each user action is a method**, named for the user intent (`signIn`, `addItemToCart`, `submitProfile`) — not the mechanic (`clickButton`).
6. **No assertions inside page-object methods** unless the assertion is the literal purpose of the method (e.g. `expectVisible()`). Specs assert.
7. **Pull locators from JSON.** When a `tests/locators/<slug>.locators.json` exists for the feature, build the locator map via `loadLocators(slug)` from `tests/utils/locator-loader.js`. This keeps the planner output and the page object in lockstep.

## Template

```js
// tests/pages/LoginPage.js
const { BasePage } = require('./BasePage');
const { loadLocators } = require('../utils/locator-loader');

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.path = '/login';

    const L = loadLocators('login-page'); // reads tests/locators/login-page.locators.json
    this.usernameInput = L.byRole(page, 'usernameInput');   // → getByRole('textbox', { name: 'Username' })
    this.passwordInput = L.byRole(page, 'passwordInput');
    this.signInButton  = L.byRole(page, 'signInButton');
    this.errorBanner   = L.byText(page, 'errorBanner');
  }

  async signIn(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }
}

module.exports = { LoginPage };
```

## Anti-patterns (reject in review)

- `await page.click('#submit')` inside a spec → must be a method on the page object.
- Selector strings duplicated between page-object and spec.
- `page.waitForTimeout(...)` — use web-first assertions instead.
- `page.locator('css=...')` when a role-based locator exists.
