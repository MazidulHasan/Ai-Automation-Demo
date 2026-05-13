// Read tests/locators/<slug>.locators.json and turn each entry into a Playwright
// Locator. The schema lives in .claude/skills/locator-json/SKILL.md.

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', 'locators');

function readFile(slug) {
  const file = path.join(ROOT, `${slug}.locators.json`);
  if (!fs.existsSync(file)) {
    throw new Error(`Locator file not found: ${file}. Run /qa-plan to generate it.`);
  }
  return JSON.parse(fs.readFileSync(file, 'utf-8'));
}

function build(page, entry, key) {
  if (!entry || !entry.strategy) {
    throw new Error(`Locator '${key}' is missing a 'strategy' field.`);
  }
  switch (entry.strategy) {
    case 'role':
      return page.getByRole(entry.role, {
        name: entry.name,
        exact: entry.exact ?? false,
      });
    case 'label':
      return page.getByLabel(entry.label, { exact: entry.exact ?? false });
    case 'placeholder':
      return page.getByPlaceholder(entry.placeholder);
    case 'text':
      return page.getByText(entry.text, { exact: entry.exact ?? false });
    case 'altText':
      return page.getByAltText(entry.altText);
    case 'title':
      return page.getByTitle(entry.title);
    case 'testId':
      return page.getByTestId(entry.testId);
    case 'css':
      return page.locator(entry.css);
    default:
      throw new Error(`Unknown locator strategy '${entry.strategy}' for '${key}'.`);
  }
}

function loadLocators(slug) {
  const data = readFile(slug);
  const elements = data.elements || {};

  const api = {
    raw: data,
    has(key) { return Object.prototype.hasOwnProperty.call(elements, key); },
    get(page, key) {
      if (!api.has(key)) throw new Error(`Unknown locator key '${key}' in ${slug}.locators.json`);
      return build(page, elements[key], key);
    },
  };

  // Sugar: typed helpers that also assert the strategy matches expectation.
  const typed = (expected) => (page, key) => {
    const entry = elements[key];
    if (!entry) throw new Error(`Unknown locator key '${key}' in ${slug}.locators.json`);
    if (entry.strategy !== expected) {
      throw new Error(
        `Locator '${key}' uses strategy '${entry.strategy}', not '${expected}'.`
      );
    }
    return build(page, entry, key);
  };

  api.byRole = typed('role');
  api.byLabel = typed('label');
  api.byPlaceholder = typed('placeholder');
  api.byText = typed('text');
  api.byAltText = typed('altText');
  api.byTitle = typed('title');
  api.byTestId = typed('testId');
  api.byCss = typed('css');

  return api;
}

module.exports = { loadLocators };
