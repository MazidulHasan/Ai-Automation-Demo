---
description: End-to-end QA automation for any web application — plans test cases, generates Playwright code, runs and self-heals.
argument-hint: <URL> <feature or page to test, e.g. "https://www.saucedemo.com/ login page">
allowed-tools: Read, Write, Edit, Glob, Grep, Bash, Agent
---

# /qa-automate — single-command Playwright automation

You are orchestrating an end-to-end QA automation pipeline.

**Arguments:** $ARGUMENTS

Parse `$ARGUMENTS` as follows:
- If the first token starts with `http://` or `https://`, treat it as `<TARGET_URL>` and everything after it as `<FEATURE>`.
- Otherwise treat the entire string as `<FEATURE>` and use `process.env.BASE_URL` as `<TARGET_URL>`. If `BASE_URL` is not set, stop and ask the user to provide a URL.

**Target URL:** `<TARGET_URL>` (derived above)
**Target feature:** `<FEATURE>` (derived above)

Before doing anything else, read these so the work that follows obeys the standards:

1. `CLAUDE.md` (project standards)
2. `.claude/skills/playwright-pom/SKILL.md`
3. `.claude/skills/playwright-fixtures/SKILL.md`
4. `.claude/skills/data-driven-testing/SKILL.md`
5. `.claude/skills/excel-test-cases/SKILL.md`
6. `.claude/skills/locator-json/SKILL.md`

Then run the four phases below **in order**. After each phase, print a one-line status update to the user. If a phase fails, stop and surface the failure — do not proceed.

---

## Phase 1 — Plan (planner agent + Playwright MCP)

Pick a kebab-case slug for the feature (e.g. `login-page` from "login page"). Call this `<slug>` for the rest of the run.

Invoke the **`playwright-test-planner`** agent using `subagent_type: "playwright-test-planner"` — never substitute `general-purpose`. The planner has the Playwright MCP tools and will open a **visible headed browser** (configured via `--headed` in `.claude/settings.json`) so the user can watch the exploration live.

Brief to pass to the agent:

> Explore `<TARGET_URL>` and produce a test plan for the feature: **<FEATURE>**.
>
> 1. Use `planner_setup_page` once, then navigate and use `browser_snapshot` to understand the page.
> 2. Cover happy paths, edge cases, validation, error handling, and at least one negative scenario.
> 3. Save the markdown plan to `specs/<slug>-plan.md` via `planner_save_plan`.
> 4. **Additionally** write `tests/locators/<slug>.locators.json` via the `Write` tool. The JSON must follow the schema in `.claude/skills/locator-json/SKILL.md` — every interactive element you used or referenced in the plan must appear with its role/label/placeholder/text so the generator can build user-first locators without re-discovering them.
> 5. Re-confirm the slug and the two output paths in your final message.

When the agent returns, verify both files exist with `Read`/`Glob`. If either is missing, ask the agent to produce it before continuing.

## Phase 2 — Excel test cases

Run the script with **both** arguments — the plan file and the full xlsx output path:

```bash
node scripts/plan-to-excel.js specs/<slug>-plan.md tests/test-cases/<slug>.xlsx
```

Immediately after, verify the file was created at the correct path:

```bash
# must print the xlsx path — if it prints nothing, the script wrote to the wrong location
npx --yes glob-cli "tests/test-cases/<slug>.xlsx"
```

If the xlsx is missing: check that you passed the full output path (not just the slug) as the second argument and re-run. If the script reports zero rows, re-invoke the planner with the note that the markdown was un-parsable.

## Phase 3 — Generate code, one scenario at a time

Read the plan (`specs/<slug>-plan.md`) and parse every scenario heading (lines starting with `#### `). For **each** scenario, in order:

Invoke the **`playwright-test-generator`** agent using `subagent_type: "playwright-test-generator"` with this brief:

> Generate a Playwright test for scenario **"<scenario title>"** of feature **<slug>**.
>
> Required reading before you write a line of code:
> - `specs/<slug>-plan.md` (the scenario and its steps)
> - `tests/locators/<slug>.locators.json` (the locators — use these, do not invent new ones)
> - `tests/pages/BasePage.js` (POM contract)
> - `tests/fixtures/test-fixtures.js` (the only allowed import of `test`)
> - `.claude/skills/playwright-pom/SKILL.md`
> - `.claude/skills/playwright-fixtures/SKILL.md`
> - `.claude/skills/data-driven-testing/SKILL.md`
>
> Deliverables:
> 1. If `tests/pages/<Feature>Page.js` does not exist, create it extending `BasePage` and exposing one method per user action. Wire its locators from the JSON file using `loadLocators('<slug>')`.
> 2. If the scenario uses tabular inputs, add or extend `tests/data/<slug>.data.json` and parameterise the test (DDT).
> 3. Create the spec at `tests/e2e/<slug>/<scenario-kebab>.spec.js`. Import `test` from the fixtures file. Use the page-object methods only — no raw `page.locator()` calls.
> 4. Before each step, put a one-line comment with the step text from the plan.
> 5. Use Playwright MCP (`browser_*`) only to verify selectors resolve; do **not** rely on `generator_write_test` for raw script output if it would bypass the POM.

After each scenario completes, give the user a one-line update: `Generated <scenario-kebab>.spec.js`.

## Phase 4 — Run + heal

```bash
npx playwright test tests/e2e/<slug> --reporter=list
```

If exit code is `0`, report success with the count of passing tests and stop.

If anything fails, invoke the **`playwright-test-healer`** agent using `subagent_type: "playwright-test-healer"`:

> Tests under `tests/e2e/<slug>` are failing. Use `test_run` / `test_debug` and the Playwright MCP to diagnose and fix them. Keep iterating until the suite is green, or mark a genuinely-unfixable test as `test.fixme` with a comment explaining the blocker. Do not modify the page object's locators without first cross-checking against `tests/locators/<slug>.locators.json` — if the locator JSON is stale, update both.

After the healer returns, re-run the suite once to confirm green.

---

## Final report (always print)

```
URL:     <TARGET_URL>
Feature: <FEATURE>
Slug:    <slug>

Outputs
  Plan         specs/<slug>-plan.md
  Locators     tests/locators/<slug>.locators.json
  Test cases   tests/test-cases/<slug>.xlsx
  Page object  tests/pages/<Feature>Page.js
  Specs        tests/e2e/<slug>/*.spec.js  (N files)
  Data         tests/data/<slug>.data.json (if any)

Run
  Passed: X   Failed: Y   Fixme: Z
  Report: npx playwright show-report
```
