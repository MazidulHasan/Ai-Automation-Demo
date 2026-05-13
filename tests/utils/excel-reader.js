// Read a TestCases workbook back into JS objects. Schema is documented in
// .claude/skills/excel-test-cases/SKILL.md.

const ExcelJS = require('exceljs');

async function readTestCases(file) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  const ws = wb.getWorksheet('TestCases');
  if (!ws) throw new Error(`Worksheet 'TestCases' not found in ${file}`);

  const headers = [];
  ws.getRow(1).eachCell((cell, col) => { headers[col] = String(cell.value || '').trim(); });

  const rows = [];
  for (let r = 2; r <= ws.rowCount; r++) {
    const row = ws.getRow(r);
    if (row.actualCellCount === 0) continue;
    const obj = {};
    headers.forEach((h, col) => {
      if (!h) return;
      const v = row.getCell(col).value;
      obj[h] = typeof v === 'object' && v && 'text' in v ? v.text : v;
    });
    obj.steps = String(obj.Steps || '').split('\n').filter(Boolean);
    rows.push({
      id: obj.ID,
      suite: obj.Suite,
      scenario: obj.Scenario,
      priority: obj.Priority,
      type: obj.Type,
      preconditions: obj.Preconditions,
      steps: obj.steps,
      expected: obj.Expected,
      specFile: obj.SpecFile,
      status: obj.Status,
    });
  }
  return rows;
}

module.exports = { readTestCases };
