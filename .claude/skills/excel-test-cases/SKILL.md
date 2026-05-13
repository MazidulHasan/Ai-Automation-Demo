---
name: excel-test-cases
description: Schema and tooling for the Excel test-case workbook produced in Phase 1 and consumed by humans. Read before editing scripts/plan-to-excel.js or any tests/test-cases/*.xlsx.
---

# Excel test cases — project standard

The workbook is the **human-readable** sibling of the markdown plan. Generation code reads the markdown / JSON, not the Excel; the Excel exists so QA reviewers can audit coverage in their familiar tool.

## Workbook schema

One file per feature: `tests/test-cases/<slug>.xlsx` with **one** worksheet named `TestCases`.

Columns (row 1 is the header):

| Column      | Description                                                                                     |
|-------------|-------------------------------------------------------------------------------------------------|
| `ID`        | `<SLUG_UPPER>-NNN`, e.g. `LOGIN-001`                                                            |
| `Suite`     | The `### ` heading in the markdown plan (e.g. "Login — happy path")                             |
| `Scenario`  | The `#### ` scenario title (e.g. "Sign in with valid credentials")                              |
| `Priority`  | `P0` / `P1` / `P2` (defaulted from suite ordering)                                              |
| `Type`      | `positive` / `negative` / `edge`                                                                |
| `Preconditions` | Free text, may be blank                                                                     |
| `Steps`     | Numbered list joined with `\n` — one item per step from the plan                                |
| `Expected`  | Free text — final assertion / outcome                                                           |
| `SpecFile`  | Pre-computed: `tests/e2e/<slug>/<scenario-kebab>.spec.js`                                       |
| `Status`    | Filled by the test run (`Not Run` / `Pass` / `Fail` / `Fixme`) — Phase 4 may update this        |

## Generation

`scripts/plan-to-excel.js` is the canonical generator. Invoke it as:

```bash
node scripts/plan-to-excel.js specs/<slug>-plan.md tests/test-cases/<slug>.xlsx
```

It uses `exceljs` (already in `package.json`). When the markdown is reshaped, update the script's parser — never hand-edit the workbook.

## Reading the workbook from code

If a script needs to read back rows (e.g. to drive code-gen), use `tests/utils/excel-reader.js`:

```js
const { readTestCases } = require('../utils/excel-reader');
const cases = await readTestCases('tests/test-cases/login-page.xlsx');
// cases = [{ id, suite, scenario, steps:[...], expected, specFile }, ...]
```
