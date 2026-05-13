---
description: Phase 1 of QA automation — explore a feature on qa.taltektc.com and produce a markdown plan, a locators JSON, and an Excel workbook of test cases.
argument-hint: <feature or page, e.g. "checkout flow">
allowed-tools: Read, Write, Glob, Grep, Bash, Agent
---

# /qa-plan — generate test cases + locators

**Target feature:** $ARGUMENTS

1. Read `.claude/skills/locator-json/SKILL.md` and `.claude/skills/excel-test-cases/SKILL.md` so the outputs match the schemas the generator phase expects.

2. Choose a kebab-case slug from the argument (e.g. `checkout-flow`).

3. Invoke the **`playwright-test-planner`** agent:

   > Explore `https://qa.taltektc.com` and produce a test plan for **$ARGUMENTS**.
   >
   > Use `planner_setup_page`, then `browser_navigate` + `browser_snapshot` to discover the UI. Cover happy paths, validation, edge cases, and at least one negative scenario.
   >
   > Save:
   > - markdown plan → `specs/<slug>-plan.md` via `planner_save_plan`
   > - locators JSON → `tests/locators/<slug>.locators.json` via `Write`, following the schema in `.claude/skills/locator-json/SKILL.md`
   >
   > Every interactive element referenced in any scenario must appear in the locators JSON.

4. After the agent returns, run:

   ```bash
   node scripts/plan-to-excel.js specs/<slug>-plan.md tests/test-cases/<slug>.xlsx
   ```

5. Report the three artifacts and the scenario count parsed from the markdown.
