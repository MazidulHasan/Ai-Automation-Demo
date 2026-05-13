// Single source of `test` for the project. Specs MUST import from here
// (not from '@playwright/test') so they inherit the page-object + data fixtures.
//
// To register a new feature's page object:
//   1. require its class at the top
//   2. add a fixture entry that constructs one per test
//
// Worker-scoped fixtures (e.g. an auth token cached across tests) belong at
// the bottom; default everything to test-scoped.

const base = require('@playwright/test');
const { loadData } = require('../utils/data-loader');

const test = base.test.extend({
  // ---- credentials / shared data ---------------------------------------
  testUser: async ({}, use) => {
    await use({
      username: process.env.QA_USER || 'demo@taltektc.com',
      password: process.env.QA_PASS || 'changeme',
    });
  },

  // ---- page-object fixtures --------------------------------------------
  // Register feature page objects below. Example pattern:
  //
  //   const { LoginPage } = require('../pages/LoginPage');
  //   loginPage: async ({ page }, use) => { await use(new LoginPage(page)); },
  //
  // The generator agent appends entries here when it scaffolds a new page.

  // ---- per-feature data fixtures ---------------------------------------
  // Example:
  //   loginData: async ({}, use) => { await use(loadData('login-page')); },
});

module.exports = { test, expect: base.expect, loadData };
