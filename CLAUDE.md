# Project: Universal Playwright Automation Framework

This project automates testing of **any web application** with Playwright + JavaScript, driven end-to-end by Claude Code.

## Single-command workflow

```
/qa-automate <URL> <feature-or-page>
```

Examples:
```
/qa-automate https://www.saucedemo.com/ login page
/qa-automate https://www.saucedemo.com/ shopping cart
/qa-automate https://example.com/app checkout flow
```

If `<URL>` is omitted, set the `BASE_URL` environment variable before running.

It runs three phases:

1. **Plan** — `playwright-test-planner` agent explores the page (via Playwright MCP), saves a markdown plan, a locators JSON, then converts the plan to an Excel workbook of test cases.
2. **Generate** — for each scenario in the Excel, the `playwright-test-generator` agent produces a spec that obeys the standards below.
3. **Heal** — `npx playwright test` runs the suite; the `playwright-test-healer` agent uses Playwright MCP to repair anything red.

Sub-commands: `/qa-plan`, `/qa-generate`, `/qa-heal`.

## Coding standards (NON-NEGOTIABLE)

All generated code must follow these. When a generator/healer agent is invoked, they will be reminded of these rules.

### 1. Page Object Model (POM)
- Every page/component gets a class under `tests/pages/` that extends `BasePage`.
- Locators are **defined once** in the constructor; spec files never call `page.locator()` / `page.getBy*` directly.
- Each user action is a method on the page object (e.g. `loginPage.signIn(user, pass)`).

### 2. User-first locators (in this order)
1. `page.getByRole(...)` — preferred for every interactive element
2. `page.getByLabel(...)`
3. `page.getByPlaceholder(...)`
4. `page.getByText(...)` / `getByAltText` / `getByTitle`
5. `page.getByTestId(...)` — only when role/label is impossible
6. CSS / XPath — only as a documented last resort, with a `// FIXME: brittle` comment

### 3. Fixtures
- All specs import `test` from `tests/fixtures/test-fixtures.js` — **never** directly from `@playwright/test`.
- Custom fixtures live in `tests/fixtures/` and inject page-objects + test data automatically.

### 4. Data-Driven Testing (DDT)
- Test data is JSON in `tests/data/<feature>.data.json` — never hardcoded in specs.
- Multiple inputs use `for (const row of dataset) test(`row.scenario`, ...)`.
- Sensitive data is read from `process.env` and never committed.

### 5. Locator JSON contract
- The planner saves discovered locators to `tests/locators/<feature>.locators.json`.
- The generator reads that JSON and turns each entry into a typed `getByRole`/`getByLabel` call on the matching page object.

### 6. File / folder convention

```
tests/
├── e2e/<feature>/<scenario>.spec.js   # specs (one scenario per file)
├── pages/<Feature>Page.js              # POM classes
├── fixtures/test-fixtures.js           # custom test = base.extend({...})
├── data/<feature>.data.json            # test inputs (DDT)
├── locators/<feature>.locators.json    # planner output
├── test-cases/<feature>.xlsx           # Excel test cases
└── utils/                              # excel + data + locator loaders

specs/
└── <feature>-plan.md                   # planner markdown output

scripts/
└── plan-to-excel.js                    # plan → xlsx converter
```

### 7. Test hygiene
- Independent: any test can run alone (no shared mutable state).
- Stable: no `waitForTimeout` / `networkidle`. Use web-first assertions (`expect(locator).toBeVisible()`).
- Named: `test.describe('Feature')` → `test('should <do something> when <condition>')`.

## Reusable skills

Project skills live under `.claude/skills/`. Read them before generating code:

- `playwright-pom` — POM rules and `BasePage` contract
- `playwright-fixtures` — custom-fixture pattern
- `data-driven-testing` — JSON-data + `for-each-test` pattern
- `excel-test-cases` — workbook schema and `excel-writer.js` usage
- `locator-json` — locator JSON schema and `locator-loader.js` usage
- `playwright-cli` — browser CLI for exploration, auto-emitting Playwright TS during generation, and `--debug=cli` test healing; see also `references/spec-driven-testing.md`, `references/test-generation.md`, `references/playwright-tests.md`