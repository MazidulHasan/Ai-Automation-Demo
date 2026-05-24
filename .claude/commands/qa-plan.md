---
description: Phase 1 of QA automation — explore a feature on any web application and produce a markdown plan, a locators JSON, and an Excel workbook of test cases.
argument-hint: <URL> <feature or page, e.g. "https://www.saucedemo.com/ checkout flow">
allowed-tools: Read, Write, Glob, Grep, Bash, Agent
---

# /qa-plan — generate test cases + locators

**Arguments:** $ARGUMENTS

Parse `$ARGUMENTS` as follows:
- If the first token starts with `http://` or `https://`, treat it as `<TARGET_URL>` and everything after it as `<FEATURE>`.
- Otherwise treat the entire string as `<FEATURE>` and use `process.env.BASE_URL` as `<TARGET_URL>`. If `BASE_URL` is not set, stop and ask the user to provide a URL.

1. Read `.claude/skills/locator-json/SKILL.md` and `.claude/skills/excel-test-cases/SKILL.md` so the outputs match the schemas the generator phase expects.

2. Choose a kebab-case slug from `<FEATURE>` (e.g. `checkout-flow`).

3. Invoke the **`playwright-test-planner`** agent using `subagent_type: "playwright-test-planner"` (never `general-purpose`). It will open a visible headed browser — the user can watch the exploration live:

   > Explore `<TARGET_URL>` and produce a test plan for **<FEATURE>**.
   >
   > Use `planner_setup_page`, then `browser_navigate` + `browser_snapshot` to discover the UI. Cover happy paths, validation, edge cases, and at least one negative scenario.
   >
   > Save:
   > - markdown plan → `specs/<slug>-plan.md` via `planner_save_plan`
   > - locators JSON → `tests/locators/<slug>.locators.json` via `Write`, following the schema in `.claude/skills/locator-json/SKILL.md`
   >
   > Every interactive element referenced in any scenario must appear in the locators JSON.

4. After the agent returns, run the script with **both** arguments — the plan file and the full xlsx output path:

   ```bash
   node scripts/plan-to-excel.js specs/<slug>-plan.md tests/test-cases/<slug>.xlsx
   ```

   Then verify the file landed in the right place with `Glob` (`tests/test-cases/<slug>.xlsx`). If the file is absent, the second argument was wrong — re-run with the full path.

5. Report the three artifacts and the scenario count parsed from the markdown.
