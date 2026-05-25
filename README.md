# Multi-Agent Playwright QA Automation Framework

A reusable QA automation framework that turns a web application feature into a structured Playwright test suite through a multi-agent workflow. The project demonstrates how Claude Code, Playwright MCP, Page Object Model patterns, locator registries, data-driven testing, Excel test-case generation, and self-healing test execution can work together in one automation pipeline.

The current demo target is the Swag Labs login page at `https://www.saucedemo.com/`, where the pipeline generated a full login test plan, locator registry, Excel test-case workbook, page object, fixture layer, test data, and 16 Playwright end-to-end specs.

## Highlights

- Multi-agent QA pipeline with separate planner, generator, and healer agents.
- Real browser exploration through Playwright MCP before generating tests.
- Human-readable test plans in Markdown and QA-friendly test cases in Excel.
- Locator JSON registry used as the source of truth for generated page objects.
- Page Object Model structure with reusable fixtures and data-driven JSON inputs.
- Cross-browser Playwright execution for Chromium, Firefox, and WebKit.
- Self-healing flow that diagnoses failing tests and updates the right layer: locators, page objects, or assertions.
- HTML, list, and JSON reporting through Playwright reporters.

## Architecture

The automation flow is designed around specialist agents with clear responsibilities:

| Phase | Agent / Tool | Responsibility | Output |
|---|---|---|---|
| Plan | `playwright-test-planner` | Explore the target feature in a live browser, identify scenarios, capture locators | `specs/<feature>-plan.md`, `tests/locators/<feature>.locators.json` |
| Convert | Node.js script | Convert Markdown scenarios into QA review format | `tests/test-cases/<feature>.xlsx` |
| Generate | `playwright-test-generator` | Generate POM-based Playwright specs from the plan, locators, and data | `tests/pages/*`, `tests/e2e/*`, `tests/data/*` |
| Heal | `playwright-test-healer` | Run tests, inspect failures, repair locator or page-object drift | Updated test assets and final report |

Full pipeline command:

```bash
/qa-automate <URL> <feature-or-page>
```

Example:

```bash
/qa-automate https://www.saucedemo.com/ login page
```

## Project Structure

```text
.
|-- .claude/
|   |-- agents/                 # Specialized planner, generator, and healer agents
|   |-- commands/               # /qa-automate, /qa-plan, /qa-generate, /qa-heal
|   `-- skills/                 # Reusable automation standards and workflows
|-- scripts/
|   `-- plan-to-excel.js        # Converts Markdown test plans into Excel test cases
|-- specs/
|   `-- login-page-plan.md      # Generated human-readable test plan
|-- tests/
|   |-- data/                   # Data-driven testing inputs
|   |-- e2e/                    # Generated Playwright specs
|   |-- fixtures/               # Shared custom Playwright fixtures
|   |-- locators/               # Locator JSON registry
|   |-- pages/                  # Page Object Model classes
|   |-- test-cases/             # Excel test-case workbooks
|   `-- utils/                  # Data, locator, and Excel helpers
|-- MULTI_AGENT_ARCHITECTURE.md # Detailed architecture notes
|-- PIPELINE.md                 # End-to-end execution flow
`-- playwright.config.js        # Cross-browser Playwright configuration
```

## Tech Stack

- JavaScript / Node.js
- Playwright Test
- Claude Code custom agents, commands, and skills
- Playwright MCP for live browser exploration and healing
- ExcelJS for test-case workbook generation
- Page Object Model and custom Playwright fixtures

## Getting Started

Install dependencies:

```bash
npm install
```

Install Playwright browsers:

```bash
npx playwright install
```

Run all generated tests:

```bash
npm test
```

Run tests in headed mode:

```bash
npm run test:headed
```

Open the Playwright HTML report:

```bash
npm run test:report
```

Convert a generated plan into Excel test cases:

```bash
node scripts/plan-to-excel.js specs/login-page-plan.md tests/test-cases/login-page.xlsx
```

## Demo Scenario

The included demo covers the Swag Labs login page and includes:

- Successful login flows for multiple valid users.
- Negative validation for empty credentials, empty password, wrong password, invalid users, and locked-out users.
- Error banner dismissal.
- Password masking checks.
- Authenticated redirect behavior.
- Input visual state validation.

Generated artifacts include:

- `specs/login-page-plan.md`
- `tests/locators/login-page.locators.json`
- `tests/test-cases/login-page.xlsx`
- `tests/pages/LoginPage.js`
- `tests/data/login-page.data.json`
- `tests/e2e/login-page/*.spec.js`

## Key Engineering Decisions

- Specs do not use raw selectors directly. They interact through page-object methods and fixture-provided page objects.
- Locators are centralized in JSON so locator updates are reusable across generated specs.
- Test data lives in JSON instead of being hardcoded in specs.
- The generator follows web-first Playwright assertions and avoids fixed waits.
- The healer fixes failures at the correct abstraction layer instead of patching brittle selectors into individual tests.

## Useful Commands

```bash
npm test
npm run test:headed
npm run test:ui
npm run test:report
npm run plan:to-excel -- specs/login-page-plan.md tests/test-cases/login-page.xlsx
```

## CV Summary

Built a multi-agent QA automation framework using Claude Code and Playwright that converts a feature URL into a maintainable end-to-end test suite. Designed specialist agents for planning, spec generation, and self-healing; implemented Markdown-to-Excel test-case conversion; enforced Page Object Model, fixture, locator registry, and data-driven testing standards; and generated cross-browser Playwright coverage for real login workflows.
