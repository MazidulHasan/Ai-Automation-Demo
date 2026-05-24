# QA Automation Pipeline — Execution Flow

This document explains exactly what happens, step by step, from the moment you type a command to a green Playwright suite.

---

## Prerequisites

| Requirement | How to check |
|---|---|
| Node.js + npm | `node --version` |
| Playwright browsers | `npx playwright install` |
| `playwright-cli` global tool | `playwright-cli --version` (install: `npm install -g @playwright/cli@latest`) |
| Environment variables | `QA_USER`, `QA_PASS` (optional — only needed for live-login tests) |

The Playwright MCP server is configured in `.claude/settings.json` with `--headed` so every browser session it opens is visible on screen.

---

## Entry points

| Command | What it does |
|---|---|
| `/qa-automate <URL> <feature>` | Full pipeline: Plan → Excel → Generate → Heal |
| `/qa-plan <URL> <feature>` | Phase 1 only: explore + plan + locators + Excel |
| `/qa-generate <slug>` | Phase 2 only: generate specs from an existing plan |
| `/qa-heal <slug>` | Phase 3 only: run suite + heal failures |

`<URL>` is optional if `BASE_URL` environment variable is already set.

---

## Full pipeline: `/qa-automate <URL> <feature>`
Example of the execution:
- `/qa-automate https://www.saucedemo.com/ login page`
- `/qa-automate https://example.com/app checkout flow`
- `/qa-automate full application` ← uses `BASE_URL` env var
### Step 1 — Claude reads the command

Claude Code looks up `.claude/commands/qa-automate.md` and executes the instructions inside. Before doing any work it reads the project standards:

- `CLAUDE.md` — coding rules (POM, fixtures, DDT, locator JSON)
- `.claude/skills/playwright-pom/SKILL.md`
- `.claude/skills/playwright-fixtures/SKILL.md`
- `.claude/skills/data-driven-testing/SKILL.md`
- `.claude/skills/excel-test-cases/SKILL.md`
- `.claude/skills/locator-json/SKILL.md`

It also derives the **slug** (kebab-case feature name, e.g. `login-page` from "login page") that threads through every file name in the rest of the run.

---

### Phase 1 — Plan

**Who:** `playwright-test-planner` specialized agent (`subagent_type: "playwright-test-planner"`).

**What it does:**

1. **Opens a real browser** using the Playwright MCP (`mcp__playwright-test__planner_setup_page` or `browser_navigate`). Because the MCP is configured with `--headed` in `.claude/settings.json`, a Chrome window appears on your screen and you can watch every click and navigation live.

2. **Explores the feature** — navigates the page, reads the accessibility tree via `browser_snapshot`, clicks through flows, triggers validation errors, inspects error messages. It also uses `playwright-cli generate-locator <ref>` to confirm the exact accessible name of each interactive element.

3. **Designs scenarios** covering:
   - Happy path (normal user behaviour)
   - Negative cases (wrong input, error states)
   - Edge / boundary cases

4. **Saves two artifacts:**

   | File | Tool used | Purpose |
   |---|---|---|
   | `specs/<slug>-plan.md` | `planner_save_plan` MCP tool | Human-readable markdown plan parsed by the Excel script |
   | `tests/locators/<slug>.locators.json` | `Write` tool | Machine-readable locator registry consumed by the page object and generator |

**Locator priority:** `role` → `label` → `placeholder` → `text` → `testId` → `css` (last resort, flagged `FIXME: brittle`).

**Output check:** Claude verifies both files exist with `Glob` before proceeding. If either is missing the pipeline stops.

---

### Phase 2 — Excel test cases

**Who:** Claude (no agent — a direct Bash call).

```bash
node scripts/plan-to-excel.js specs/<slug>-plan.md tests/test-cases/<slug>.xlsx
```

**What happens:**

1. `scripts/plan-to-excel.js` parses every `#### ` scenario heading from the markdown.
2. It extracts: Suite, Scenario title, Priority, Type, Preconditions, Steps (numbered list), Expected outcome.
3. Writes one row per scenario to `tests/test-cases/<slug>.xlsx` (columns: ID, Suite, Scenario, Priority, Type, Preconditions, Steps, Expected, SpecFile, Status).

**Verification:** Claude runs `Glob("tests/test-cases/<slug>.xlsx")` immediately after. If the file is absent, the script was called with the wrong arguments and must be re-run with the full output path.

---

### Phase 3 — Generate specs

**Who:** `playwright-test-generator` specialized agent (`subagent_type: "playwright-test-generator"`), invoked **once per scenario** in series.

For each `#### ` heading in the plan, Claude invokes a fresh generator agent with the scenario title, slug, plan, and locators JSON.

**What each generator run does:**

1. **Reads context:** plan file, locators JSON, `BasePage.js`, `test-fixtures.js`, POM/fixture/DDT skill files.

2. **Creates or extends the page object** (`tests/pages/<Feature>Page.js`):
   - Extends `BasePage`
   - Constructor calls `loadLocators('<slug>')` — every locator comes from the JSON, nothing is hardcoded
   - One method per user action (e.g. `signIn(email, password)`)

3. **Wires fixtures** in `tests/fixtures/test-fixtures.js`:
   - Adds `<feature>Page` fixture that injects `new <Feature>Page(page)`
   - Adds `<feature>Data` fixture if the scenario is data-driven

4. **Creates or extends the data file** (`tests/data/<slug>.data.json`) for any scenario with multiple input rows.

5. **Walks the scenario live with `playwright-cli`** — this step is mandatory and runs before the spec is written:
   ```bash
   playwright-cli open <TARGET_URL>
   playwright-cli snapshot            # get element refs (e1, e2, …)
   playwright-cli fill e3 "value"     # auto-emits: await page.getByRole('textbox', { name: '…' }).fill('value')
   playwright-cli click e7            # auto-emits: await page.getByRole('button', { name: '…' }).click()
   playwright-cli close
   ```
   Every `playwright-cli` action prints the equivalent Playwright TypeScript. The generator harvests this output and refactors it into POM-style method calls.

   **If a locator from the JSON does not resolve during the walk**, the generator switches to Playwright MCP for live discovery:
   ```
   browser_navigate → page URL
   browser_snapshot → read live accessibility tree
   browser_generate_locator(ref) → returns best Playwright locator expression
   ```
   The locators JSON is updated first (following role→label→placeholder→text→testId→css priority), then the page object is derived from the updated JSON. The spec is never patched directly.

6. **Writes the spec** (`tests/e2e/<slug>/<scenario-kebab>.spec.js`):
   - Imports `test`, `expect` from `tests/fixtures/test-fixtures.js` — never from `@playwright/test` directly
   - Uses only page-object methods — no raw `page.locator()` / `page.getBy*()` in the spec
   - One-line `// N. <step>` comment before each step, copied verbatim from the plan
   - Data-driven: `for (const row of dataset.<key>) test(...)` when multiple input rows exist
   - No `waitForTimeout`, no `networkidle` — web-first assertions only

**After each scenario:** Claude prints `Generated <scenario-kebab>.spec.js`.

---

### Phase 4 — Run + Heal

**Step 1 — Run the suite:**

```bash
npx playwright test tests/e2e/<slug>/ --reporter=list
```

Playwright runs all specs in the feature folder across three browsers (Chromium, Firefox, WebKit) as configured in `playwright.config.js`.

**If exit code is 0:** Pipeline is complete. Claude prints the final report.

**If anything fails — Step 2 — Healer agent:**

`playwright-test-healer` (`subagent_type: "playwright-test-healer"`) is invoked with the list of failing specs.

The healer's diagnosis loop for each failure:

```
1. Run the failing test paused in background:
   PLAYWRIGHT_HTML_OPEN=never npx playwright test <spec> --debug=cli

2. Attach with playwright-cli:
   playwright-cli attach tw-XXXX
   playwright-cli snapshot            → did the selector change / rename?
   playwright-cli console             → app-side JS errors?
   playwright-cli requests            → failed network call?
   playwright-cli generate-locator e5 → get the corrected locator expression

3. If playwright-cli cannot resolve the element (ref missing from snapshot,
   generate-locator returns nothing, or attach fails) → switch to Playwright MCP:
   browser_navigate("<TARGET_URL>/<path>")
   browser_snapshot()                 → read live accessibility tree
   browser_generate_locator(ref)      → returns best Playwright locator expression

4. Fix at the right layer:
   - Locator drift → update BOTH tests/locators/<slug>.locators.json AND the page object
   - Page-object bug → fix the method (not the spec)
   - Assertion bug → fix the spec (never weaken the assertion)
   - Removed feature → mark test.fixme('title') with a one-line comment
```

**Step 3 — Confirm green:**

After the healer returns, the suite is re-run once to confirm. The final report always shows: Passed / Failed / Fixme counts + `npx playwright show-report` path.

---

## File map — everything the pipeline produces

```
specs/
└── <slug>-plan.md                        # Phase 1: human-readable test plan

tests/
├── locators/<slug>.locators.json         # Phase 1: UI element registry (source of truth)
├── test-cases/<slug>.xlsx                # Phase 2: Excel workbook (one row per scenario)
├── pages/<Feature>Page.js                # Phase 3: Page Object Model class
├── fixtures/test-fixtures.js             # Phase 3: updated — new page-object + data fixtures
├── data/<slug>.data.json                 # Phase 3: DDT inputs (created if needed)
└── e2e/<slug>/
    ├── <scenario-1>.spec.js              # Phase 3: one file per scenario
    ├── <scenario-2>.spec.js
    └── ...
```

---

## How the pieces connect

```
/qa-automate https://www.saucedemo.com/ login page
        │
        ▼
qa-automate.md (orchestrator)
        │
        ├─── Phase 1 ──▶ playwright-test-planner agent
        │                      │  uses Playwright MCP (headed browser visible)
        │                      │  uses playwright-cli generate-locator
        │                      ▼
        │               specs/login-page-plan.md
        │               tests/locators/login-page.locators.json
        │
        ├─── Phase 2 ──▶ node scripts/plan-to-excel.js
        │                      ▼
        │               tests/test-cases/login-page.xlsx
        │
        ├─── Phase 3 ──▶ playwright-test-generator agent (× N scenarios)
        │                      │
        │                      ├─ reads plan + locators JSON
        │                      ├─ walks scenario live with playwright-cli
        │                      │     playwright-cli open / snapshot / fill / click
        │                      │     harvests auto-emitted TypeScript → refactors into POM calls
        │                      ├─ if locator missing → Playwright MCP fallback
        │                      │     browser_navigate → browser_snapshot → browser_generate_locator
        │                      │     updates locators JSON first, then derives page-object locator
        │                      └─ writes page object + fixtures + data file + spec
        │                      ▼
        │               tests/pages/LoginPage.js
        │               tests/fixtures/test-fixtures.js (updated)
        │               tests/data/login-page.data.json
        │               tests/e2e/login-page/*.spec.js
        │
        └─── Phase 4 ──▶ npx playwright test
                               │
                    ┌──────────┴──────────┐
                  green                 failures
                    │                      │
                  done        playwright-test-healer agent
                                     │
                                     ├─ attaches via playwright-cli --debug=cli
                                     │     snapshot / console / requests / generate-locator
                                     ├─ if element not found → Playwright MCP fallback
                                     │     browser_navigate → browser_snapshot
                                     │     browser_generate_locator → update JSON + page object
                                     └─ fixes locators / methods / assertions
                                     ▼
                              re-run → green
```

---

## Coding standards enforced at every phase

| Standard | Where enforced |
|---|---|
| POM — specs never call `page.locator()` | Generator agent + healer agent |
| Imports from `test-fixtures.js` only | Generator agent template |
| Locator JSON is the source of truth | Planner writes it; generator reads it; healer keeps it in sync |
| No `waitForTimeout` / `networkidle` | Both agent definitions explicitly forbid it |
| Data-driven inputs in JSON, not hardcoded | Generator agent uses `loadData()` |
| Sensitive credentials from `process.env` | `testUser` fixture reads `QA_USER` / `QA_PASS` |

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| No browser window opens during planning | MCP not configured headed | Confirm `--headed` is in `.claude/settings.json` MCP args |
| Excel file missing after Phase 2 | Script called with slug instead of full path | Re-run: `node scripts/plan-to-excel.js specs/<slug>-plan.md tests/test-cases/<slug>.xlsx` |
| Generator uses `general-purpose` agent | Orchestrator substituted wrong agent type | Ensure `subagent_type: "playwright-test-generator"` in the Agent call |
| "Unknown locator key" at runtime | Locator in page object not in JSON | Add the element to `tests/locators/<slug>.locators.json` first |
| `playwright-cli generate-locator` returns nothing during healing | Element removed or renamed in the app | Use MCP fallback: `browser_navigate` → `browser_snapshot` → `browser_generate_locator` to find the new locator |
| Generator spec written without `playwright-cli` walk | Agent skipped Step 5 | Re-run the generator with an explicit note that the `playwright-cli` walk is mandatory before writing any spec code |
| Valid-login tests skip in CI | `QA_USER` / `QA_PASS` env vars not set | `$env:QA_USER="username"; $env:QA_PASS="password"` before running |
