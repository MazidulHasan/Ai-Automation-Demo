// Load tests/data/<slug>.data.json. Throws a clear error if the file is missing
// so the generator agent knows it needs to scaffold one.

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', 'data');

function loadData(slug) {
  const file = path.join(ROOT, `${slug}.data.json`);
  if (!fs.existsSync(file)) {
    throw new Error(
      `Data file not found: ${file}. Create it or remove the loadData('${slug}') call.`
    );
  }
  return JSON.parse(fs.readFileSync(file, 'utf-8'));
}

module.exports = { loadData };
