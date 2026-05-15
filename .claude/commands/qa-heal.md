---
description: Phase 3 of QA automation — run the spec suite for a feature and self-heal failures via the healer agent.
argument-hint: <slug> (e.g. login-page) — matches tests/e2e/<slug>/
allowed-tools: Read, Edit, Glob, Grep, Bash, Agent
---

# /qa-heal — run and self-heal

**Slug:** $ARGUMENTS

1. Run:

   ```bash
   npx playwright test tests/e2e/$ARGUMENTS --reporter=list
   ```

2. If exit code is `0`, print a green summary (passed count) and stop.

3. Otherwise invoke the **`playwright-test-healer`** agent using `subagent_type: "playwright-test-healer"`:

   > Tests under `tests/e2e/$ARGUMENTS` are failing. Use `test_run` / `test_debug` plus Playwright MCP (`browser_snapshot`, `browser_generate_locator`) to diagnose and fix. Iterate until the suite is green or a test is genuinely unfixable — in that case mark it `test.fixme` with a comment.
   >
   > When updating locators, cross-check `tests/locators/$ARGUMENTS.locators.json`. If the JSON is stale, update both the JSON and the page object so they stay in sync.

4. After the healer returns, re-run once and print the final pass/fail/fixme counts plus the path to the HTML report.
