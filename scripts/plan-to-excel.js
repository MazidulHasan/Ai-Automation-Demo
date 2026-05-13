#!/usr/bin/env node
// Convert a planner-produced markdown plan into the Excel test-case workbook.
//
//   node scripts/plan-to-excel.js specs/<slug>-plan.md tests/test-cases/<slug>.xlsx
//
// Expected markdown shape (matches what the planner agent emits):
//
//   # <feature title>
//   ## <optional section>
//   ### <suite name>
//   **Seed:** `tests/seed.spec.ts`            (optional)
//   **Preconditions:** ...                    (optional)
//
//   #### <scenario name>
//   **Type:** positive | negative | edge      (optional, default positive)
//   **Priority:** P0 | P1 | P2                (optional, default P1)
//   **Steps:**
//   1. step one
//   2. step two
//   **Expected:** ...                         (optional)

const fs = require('fs');
const path = require('path');
const { writeTestCases } = require('../tests/utils/excel-writer');

function slugify(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function parsePlan(md) {
  const lines = md.split(/\r?\n/);
  const rows = [];
  let suite = '';
  let scenario = null;
  let inSteps = false;

  const flush = () => {
    if (scenario) {
      rows.push(scenario);
      scenario = null;
      inSteps = false;
    }
  };

  for (const raw of lines) {
    const line = raw.replace(/\s+$/, '');

    const suiteMatch = line.match(/^###\s+(?!#)(.+)$/);
    if (suiteMatch) { flush(); suite = suiteMatch[1].replace(/^\d+\.\s*/, '').trim(); continue; }

    const scenarioMatch = line.match(/^####\s+(.+)$/);
    if (scenarioMatch) {
      flush();
      const title = scenarioMatch[1].replace(/^\d+\.\d+\s*/, '').trim();
      scenario = {
        suite,
        scenario: title,
        priority: 'P1',
        type: 'positive',
        preconditions: '',
        steps: [],
        expected: '',
      };
      continue;
    }

    if (!scenario) continue;

    const meta = line.match(/^\*\*(Type|Priority|Preconditions|Expected)\*\*:\s*(.*)$/i);
    if (meta) {
      const k = meta[1].toLowerCase();
      if (k === 'type') scenario.type = meta[2].trim().toLowerCase() || 'positive';
      else if (k === 'priority') scenario.priority = meta[2].trim().toUpperCase() || 'P1';
      else if (k === 'preconditions') scenario.preconditions = meta[2].trim();
      else if (k === 'expected') scenario.expected = meta[2].trim();
      inSteps = false;
      continue;
    }

    if (/^\*\*Steps\*\*:?$/i.test(line)) { inSteps = true; continue; }

    if (inSteps) {
      const step = line.match(/^\s*(?:\d+\.|[-*])\s+(.+)$/);
      if (step) { scenario.steps.push(step[1].trim()); continue; }
      if (line.trim() === '') { /* keep collecting */ continue; }
      inSteps = false; // anything non-list ends the steps block
    }
  }
  flush();
  return rows;
}

async function main() {
  const [, , inFile, outFile] = process.argv;
  if (!inFile || !outFile) {
    console.error('Usage: node scripts/plan-to-excel.js <plan.md> <out.xlsx>');
    process.exit(2);
  }
  if (!fs.existsSync(inFile)) {
    console.error(`Plan not found: ${inFile}`);
    process.exit(2);
  }

  const md = fs.readFileSync(inFile, 'utf-8');
  const slug = path.basename(inFile).replace(/-plan\.md$/, '').replace(/\.md$/, '');
  const SLUG_UPPER = slug.toUpperCase().replace(/-/g, '_');

  const parsed = parsePlan(md);
  if (parsed.length === 0) {
    console.error('No scenarios parsed from the plan. Check that headings use #### and steps use **Steps**.');
    process.exit(1);
  }

  const rows = parsed.map((r, i) => ({
    ID: `${SLUG_UPPER}-${String(i + 1).padStart(3, '0')}`,
    Suite: r.suite || 'General',
    Scenario: r.scenario,
    Priority: r.priority,
    Type: r.type,
    Preconditions: r.preconditions,
    Steps: r.steps,
    Expected: r.expected,
    SpecFile: `tests/e2e/${slug}/${slugify(r.scenario)}.spec.js`,
    Status: 'Not Run',
  }));

  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  await writeTestCases(outFile, rows);
  console.log(`Wrote ${rows.length} test case(s) to ${outFile}`);
}

main().catch((err) => { console.error(err); process.exit(1); });
