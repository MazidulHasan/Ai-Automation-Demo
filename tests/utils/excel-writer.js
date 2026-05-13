// Write a TestCases workbook. Used by scripts/plan-to-excel.js — also exposed
// for any future tooling that needs to emit the same shape.

const ExcelJS = require('exceljs');

const COLUMNS = [
  { header: 'ID',            key: 'ID',            width: 14 },
  { header: 'Suite',         key: 'Suite',         width: 30 },
  { header: 'Scenario',      key: 'Scenario',      width: 40 },
  { header: 'Priority',      key: 'Priority',      width: 10 },
  { header: 'Type',          key: 'Type',          width: 12 },
  { header: 'Preconditions', key: 'Preconditions', width: 30 },
  { header: 'Steps',         key: 'Steps',         width: 60 },
  { header: 'Expected',      key: 'Expected',      width: 40 },
  { header: 'SpecFile',      key: 'SpecFile',      width: 50 },
  { header: 'Status',        key: 'Status',        width: 12 },
];

async function writeTestCases(file, rows) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('TestCases', { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = COLUMNS;

  ws.getRow(1).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E5BBA' } };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
  });

  for (const row of rows) {
    const steps = Array.isArray(row.steps) ? row.steps.join('\n') : (row.Steps || row.steps || '');
    ws.addRow({
      ID:            row.ID            ?? row.id,
      Suite:         row.Suite         ?? row.suite,
      Scenario:      row.Scenario      ?? row.scenario,
      Priority:      row.Priority      ?? row.priority ?? 'P1',
      Type:          row.Type          ?? row.type ?? 'positive',
      Preconditions: row.Preconditions ?? row.preconditions ?? '',
      Steps:         steps,
      Expected:      row.Expected      ?? row.expected ?? '',
      SpecFile:      row.SpecFile      ?? row.specFile ?? '',
      Status:        row.Status        ?? row.status ?? 'Not Run',
    });
  }

  ws.eachRow({ includeEmpty: false }, (row, rowNum) => {
    if (rowNum === 1) return;
    row.alignment = { vertical: 'top', wrapText: true };
  });

  await wb.xlsx.writeFile(file);
}

module.exports = { writeTestCases };
