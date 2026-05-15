---
description: Phase 2 of QA automation — generate Playwright code (POM + fixtures + DDT) for each scenario in an existing plan.
argument-hint: <slug> (matches existing specs/<slug>-plan.md)
allowed-tools: Read, Write, Edit, Glob, Grep, Bash, Agent
---

# /qa-generate — generate Playwright specs from a plan

**Slug:** $ARGUMENTS

1. Verify inputs exist:
   - `specs/$ARGUMENTS-plan.md`
   - `tests/locators/$ARGUMENTS.locators.json`

   If either is missing, stop and tell the user to run `/qa-plan` first.

2. Read these so you know the contract code must honor:
   - `CLAUDE.md`
   - `.claude/skills/playwright-pom/SKILL.md`
   - `.claude/skills/playwright-fixtures/SKILL.md`
   - `.claude/skills/data-driven-testing/SKILL.md`
   - `tests/pages/BasePage.js`
   - `tests/fixtures/test-fixtures.js`

3. Parse `specs/$ARGUMENTS-plan.md` for every `#### ` scenario heading.

4. For each scenario, invoke the **`playwright-test-generator`** agent using `subagent_type: "playwright-test-generator"` with the brief shown in `/qa-automate`'s Phase 3. Do them serially so the page object is created once and reused.

5. After the loop, list every file created or modified and remind the user they can now run `/qa-heal $ARGUMENTS`.
