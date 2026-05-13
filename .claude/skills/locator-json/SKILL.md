---
name: locator-json
description: Schema for the locators JSON produced by the planner and consumed by the generator and page objects. Read before writing tests/locators/*.json or editing tests/utils/locator-loader.js.
---

# Locator JSON — project standard

The planner agent produces this file during exploration. The generator agent and every page object read from it. It is the single source of truth for **what** a UI element is on the page; the page object decides **how** to act on it.

## File path

`tests/locators/<slug>.locators.json` — slug matches the plan / spec folder slug.

## Schema

```json
{
  "feature": "login-page",
  "url": "/login",
  "elements": {
    "usernameInput": {
      "strategy": "role",
      "role": "textbox",
      "name": "Username",
      "exact": false,
      "description": "Email/username field at the top of the login form"
    },
    "passwordInput": {
      "strategy": "role",
      "role": "textbox",
      "name": "Password"
    },
    "signInButton": {
      "strategy": "role",
      "role": "button",
      "name": "Sign in"
    },
    "errorBanner": {
      "strategy": "text",
      "text": "Invalid credentials",
      "exact": false
    },
    "rememberMe": {
      "strategy": "label",
      "label": "Remember me"
    },
    "legacyDropdown": {
      "strategy": "css",
      "css": "select[name='country']",
      "description": "FIXME: brittle — no accessible name available"
    }
  }
}
```

### `strategy` — pick in this order, write the first that works:

| strategy        | extra keys                                  | maps to                                                  |
|-----------------|---------------------------------------------|----------------------------------------------------------|
| `role`          | `role`, `name`, optional `exact`            | `page.getByRole(role, { name, exact })`                  |
| `label`         | `label`, optional `exact`                   | `page.getByLabel(label, { exact })`                      |
| `placeholder`   | `placeholder`                               | `page.getByPlaceholder(placeholder)`                     |
| `text`          | `text`, optional `exact`                    | `page.getByText(text, { exact })`                        |
| `altText`       | `altText`                                   | `page.getByAltText(altText)`                             |
| `title`         | `title`                                     | `page.getByTitle(title)`                                 |
| `testId`        | `testId`                                    | `page.getByTestId(testId)`                               |
| `css`           | `css` + mandatory `description` starting with `FIXME:` | `page.locator(css)` — last resort      |

Every element **must** have a `strategy`. Optional `description` field documents intent.

## Consumption

`tests/utils/locator-loader.js` exposes `loadLocators(slug)` which returns an object with helpers (`byRole`, `byLabel`, `byPlaceholder`, `byText`, `byAltText`, `byTitle`, `byTestId`, `byCss`) and a generic `get(page, key)` that dispatches on `strategy`. Prefer `get` in page objects:

```js
const L = loadLocators('login-page');
this.usernameInput = L.get(page, 'usernameInput');
this.signInButton  = L.get(page, 'signInButton');
```

## Maintenance rule

If the healer agent has to change a selector, it updates **both** the JSON and the page-object constructor. Never just the page object.
