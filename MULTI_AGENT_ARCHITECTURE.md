# Multi-Agent QA Automation Pipeline Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       USER INPUT: /qa-automate <URL> <FEATURE>               │
│                    (e.g., /qa-automate https://www.saucedemo.com/ login)    │
└──────────────────────────────┬──────────────────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                    ORCHESTRATOR (Claude Code Main Agent)                     │
│                                                                              │
│  1. Parse arguments (URL + Feature)                                         │
│  2. Derive slug (kebab-case)                                               │
│  3. Read coding standards & prerequisites                                   │
│  4. Invoke 4 phases sequentially                                            │
└──────────────────────────────┬──────────────────────────────────────────────┘
                               │
                ┌──────────────┼──────────────┬───────────────┐
                ▼              ▼              ▼               ▼
         ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
         │ PHASE 1  │  │ PHASE 2  │  │ PHASE 3  │  │ PHASE 4  │
         │  PLAN    │  │ EXCEL    │  │GENERATE  │  │RUN+HEAL  │
         └──────────┘  └──────────┘  └──────────┘  └──────────┘
```

---

## Phase 1: Planning (Playwright-Test-Planner Agent)

```
┌────────────────────────────────────────────────────────────────────┐
│                   PLAYWRIGHT-TEST-PLANNER AGENT                    │
│                    (Specialized Subagent)                          │
│                                                                    │
│  Tools Available:                                                  │
│  ✓ Playwright MCP (browser_*, planner_*)                          │
│  ✓ File I/O (Read, Write, Glob)                                   │
│  ✓ Bash (for CLI commands)                                        │
└──────────────────────────┬───────────────────────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        ▼                  ▼                  ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│SETUP BROWSER │  │  EXPLORE     │  │ DESIGN TEST  │
│              │  │  PAGE LIVE   │  │  SCENARIOS   │
│ • Open page  │  │              │  │              │
│ • Take snap  │  │ • Navigate   │  │ • Happy path │
│ • Read a11y  │  │ • Click UI   │  │ • Negative   │
│   tree       │  │ • Get refs   │  │ • Edge cases │
└──────────────┘  └──────────────┘  └──────────────┘
                           │
        ┌──────────────────┴──────────────────┐
        ▼                                      ▼
┌─────────────────────────┐      ┌─────────────────────────┐
│  MARKDOWN PLAN          │      │  LOCATORS JSON          │
│  (specs/<slug>-plan.md) │      │  (tests/locators/...)   │
│                         │      │                         │
│ • Test scenarios        │      │ • Element registry      │
│ • Steps & expectations  │      │ • User-first locators   │
│ • Scenario metadata     │      │ • Role/label/text/ID    │
│ • Readable by humans    │      │ • Machine-readable      │
└─────────────────────────┘      └─────────────────────────┘
```

---

## Phase 2: Excel Conversion (Node Script)

```
┌───────────────────────────────────────────────────────────────┐
│              node scripts/plan-to-excel.js                    │
│                                                               │
│  Input:   specs/login-page-plan.md                           │
│  ────────────────────────────────────────────────────────────│
│                                                               │
│  Parse:   Extract #### scenario headings, steps, metadata    │
│                                                               │
│  Output:  tests/test-cases/login-page.xlsx                  │
│  ────────────────────────────────────────────────────────────│
│  • One row per scenario                                      │
│  • Columns: ID, Suite, Scenario, Priority, Type, Steps      │
│  • QA-friendly format for review & sign-off                 │
└───────────────────────────────────────────────────────────────┘
```

---

## Phase 3: Spec Generation (Playwright-Test-Generator Agent)

```
┌────────────────────────────────────────────────────────────────────┐
│          PLAYWRIGHT-TEST-GENERATOR AGENT (× N scenarios)          │
│                    (Specialized Subagent)                         │
│                                                                   │
│  Invoked ONCE PER SCENARIO — reads plan + locators + prior work  │
└──────────────────────────┬─────────────────────────────────────────┘
                           │
        ┌──────────────────┼──────────────────────────┐
        ▼                  ▼                         ▼
┌──────────────┐  ┌─────────────────────┐  ┌──────────────────┐
│CREATE PAGE   │  │WALK SCENARIO WITH   │  │WRITE SPEC FILE   │
│OBJECT        │  │playwright-cli       │  │                  │
│              │  │                     │  │tests/e2e/<slug>/ │
│ • Extend     │  │• playwright-cli     │  │  <scenario>.js   │
│   BasePage   │  │  open <URL>         │  │                  │
│ • Load       │  │• snapshot           │  │ • Import test    │
│   locators   │  │• fill/click/type    │  │   from fixtures  │
│   from JSON  │  │• harvest emitted TS │  │ • Use page-obj   │
│ • Create     │  │• auto-refactor to   │  │   only (POM)     │
│   methods    │  │  POM calls          │  │ • No raw         │
│              │  │                     │  │   page.locator() │
└──────────────┘  └─────────────────────┘  └──────────────────┘
                           │
                           │ If locator missing or wrong:
                           │ Fall back to Playwright MCP
                           │ (browser_navigate → snapshot → generate_locator)
                           │
        ┌──────────────────┴─────────────────┐
        ▼                                     ▼
┌────────────────┐              ┌────────────────────────┐
│ PAGE OBJECT    │              │ SPEC FILES             │
│(tests/pages/)  │              │ (tests/e2e/<slug>/)    │
│                │              │                        │
│• LoginPage.js  │              │• sign-in-happy.spec.js │
│• Methods per   │              │• error-scenario.spec.js│
│  user action   │              │• edge-case.spec.js     │
│• All locators  │              │• ... (one per scenario)│
│  from JSON     │              │                        │
└────────────────┘              └────────────────────────┘
```

---

## Phase 4: Test Execution & Self-Healing

```
┌──────────────────────────────────────────────────────────┐
│            npx playwright test                           │
│                                                          │
│  Run all specs in tests/e2e/<slug>/ across browsers    │
│  (Chromium, Firefox, WebKit)                           │
└──────────────┬───────────────────────────────────────────┘
               │
      ┌────────┴────────┐
      ▼                 ▼
  ✅ PASS          ❌ FAIL
    │               │
    │               ▼
    │        ┌──────────────────────────────────────┐
    │        │ PLAYWRIGHT-TEST-HEALER AGENT         │
    │        │ (Specialized Subagent)               │
    │        │                                      │
    │        │ Tools: Playwright MCP, playwright-cli│
    │        │                                      │
    │        │ 1. Attach to failing test            │
    │        │ 2. Take snapshot of live page        │
    │        │ 3. Use generate-locator to find      │
    │        │    correct selector                  │
    │        │ 4. Update locators.json + page-obj   │
    │        │ 5. Re-test                           │
    │        └──────────────────────────────────────┘
    │               │
    │               ▼
    │        ┌──────────────────┐
    │        │ Re-run suite     │
    │        │ (auto-retry)     │
    │        └─────────┬────────┘
    │                  │
    └──────────┬───────┘
               ▼
        ┌──────────────┐
        │ FINAL RESULT │
        │ Pass/Fail... │
        │ HTML Report  │
        └──────────────┘
```

---

## Data Flow & File Dependencies

```
PLANNER PRODUCES:
    specs/login-page-plan.md
    tests/locators/login-page.locators.json
            │
            ├─────────────────┬────────────────┐
            │                 ▼                │
            │          (plan-to-excel.js)     │
            │                 │               │
            │                 ▼               │
            │      tests/test-cases/         │
            │         login-page.xlsx         │
            │                                 │
            ▼                                 ▼
    GENERATOR AGENT (×16 scenarios)
    Reads: plan + locators.json
    Writes:
        ├─ tests/pages/LoginPage.js
        ├─ tests/fixtures/test-fixtures.js (update)
        ├─ tests/data/login-page.data.json
        └─ tests/e2e/login-page/*.spec.js (16 files)
            │
            ▼
        RUN & HEAL
        Playwright test runner
        + Healer agent (on failure)
            │
            ▼
        HTML Report
        playwright-report/
```

---

## Agent Specialization

```
┌─────────────────────────────────────────────────────────────────┐
│                        MAIN ORCHESTRATOR                        │
│  (Claude Code — implements /qa-automate command)               │
│                                                                 │
│  Role: Coordinate phases, parse args, verify outputs           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│              PLAYWRIGHT-TEST-PLANNER (Agent 1)                  │
│                                                                 │
│  Specialization: Browser exploration & test design             │
│  Tools: Playwright MCP (headed browser visible on screen)       │
│  Output: Markdown plan + locators JSON                         │
│  Token budget: Optimized for live UI inspection                │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│            PLAYWRIGHT-TEST-GENERATOR (Agent 2)                  │
│                                                                 │
│  Specialization: Code generation from plans & locators         │
│  Tools: Playwright MCP + playwright-cli for POM walkthrough    │
│  Output: Page objects + test specs (POM-based)                 │
│  Constraint: Never bypasses POM via raw page.locator()         │
│  Token budget: Efficient per-scenario generation               │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│              PLAYWRIGHT-TEST-HEALER (Agent 3)                   │
│                                                                 │
│  Specialization: Test failure diagnosis & remediation          │
│  Tools: Test runner + Playwright MCP + playwright-cli          │
│  Strategy: Diagnose root cause → update locators.json first    │
│            then sync page object                                │
│  Success metric: Suite turns green or tests marked test.fixme   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Key Design Principles

### 1. **Separation of Concerns**
- **Planner**: Discovers UI via live exploration
- **Generator**: Writes code from discovered elements
- **Healer**: Fixes runtime failures by observing live behavior

### 2. **Single Source of Truth**
- `tests/locators/<slug>.locators.json` is authoritative
- All agents read from it
- Healer updates it first before touching page objects

### 3. **User-First Locators** (Priority Order)
1. `getByRole` (button, textbox, link, etc.)
2. `getByLabel`
3. `getByPlaceholder`
4. `getByText` / `getByAltText`
5. `getByTestId`
6. CSS/XPath (last resort, flagged as FIXME)

### 4. **Page Object Model (POM)**
- All specs use page-object methods only
- No raw `page.locator()` in specs
- Each page object method = one user action
- Locators defined once in constructor

### 5. **Data-Driven Testing (DDT)**
- Test data in `tests/data/<slug>.data.json`
- Multiple input rows parameterized with `for` loops
- Sensitive data from `process.env`

### 6. **Independence & Stability**
- Each test runs in isolation (no shared state)
- No `waitForTimeout` — web-first assertions only
- Playwright's built-in `expect()` timeouts handle flakiness

---

## Success Metrics

| Phase | Output | Quality Gate |
|---|---|---|
| **1 (Plan)** | Markdown plan + locators JSON | Both files present, >0 scenarios |
| **2 (Excel)** | Test case workbook | Rows match scenario count |
| **3 (Generate)** | Spec files + page objects | All scenarios have `.spec.js` |
| **4 (Run+Heal)** | Green suite or fixme tests | No ❌ failures in final run |

---

## Example: Saucedemo Login Page

```
Input:  /qa-automate https://www.saucedemo.com/ login page
Output: 16 test scenarios → 15 passing + 1 fixme across 3 browsers
Files:  1 POM class + 16 spec files + locators JSON + Excel workbook
Time:   ~5 minutes (full pipeline, all 4 phases)
```

---

## How to Extend to New Applications

```
1. User runs:
   /qa-automate https://your-app.com/ checkout flow

2. System:
   ├─ Planner explores https://your-app.com/checkout
   ├─ Discovers UI elements & patterns
   ├─ Generates plan + locators
   ├─ Generator creates POM + specs
   ├─ Healer fixes any failures
   └─ Reports: N tests passing

3. Output reusable:
   ├─ Page objects for future tests
   ├─ Locator registry for drift detection
   ├─ Excel audit trail for QA
   └─ Specs in version control
```
