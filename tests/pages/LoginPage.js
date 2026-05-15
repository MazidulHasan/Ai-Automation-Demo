// Page Object for the Login page at https://qa.taltektc.com/
// Extends BasePage. All locators come from the locator-loader; specs never
// call page.locator() / page.getBy*() directly.

const { BasePage } = require('./BasePage');
const { loadLocators } = require('../utils/locator-loader');

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.path = 'https://qa.taltektc.com/';

    // Load all locators from login-page.locators.json via the locator-loader.
    // Each key maps to a factory function — call loc.get(page, key) to obtain
    // the Playwright Locator at the moment it is needed.
    this._loc = loadLocators('login-page');
  }

  // ── Private helpers ──────────────────────────────────────────────────────

  _get(key) {
    return this._loc.get(this.page, key);
  }

  // ── Navigation ───────────────────────────────────────────────────────────

  /**
   * Navigate to the login page and wait for the form container to become
   * visible. The container starts hidden (Bootstrap d-none) and is only
   * revealed after handleVisibilityChange fires on the page.
   */
  async goto() {
    await this.page.goto(this.path);
    // Wait for the form container — it is initially hidden via d-none.
    await this._get('formContainer').waitFor({ state: 'visible' });
  }

  // ── Form interactions ────────────────────────────────────────────────────

  /** Fill the "Email address or Student ID" input. */
  async fillEmailOrId(value) {
    await this._get('emailOrIdInput').fill(value);
  }

  /** Fill the password input. */
  async fillPassword(value) {
    await this._get('passwordInput').fill(value);
  }

  /** Click the Log In submit button. */
  async clickLogIn() {
    await this._get('logInButton').click();
  }

  /**
   * Combined action: fill both fields then click Log In.
   * @param {string} emailOrId
   * @param {string} password
   */
  async signIn(emailOrId, password) {
    await this.fillEmailOrId(emailOrId);
    await this.fillPassword(password);
    await this.clickLogIn();
  }

  // ── Link navigation ──────────────────────────────────────────────────────

  /** Click the "Forgot password?" link. */
  async clickForgotPassword() {
    await this._get('forgotPasswordLink').click();
  }

  /** Click the "Create new account" link. */
  async clickCreateNewAccount() {
    await this._get('createNewAccountLink').click();
  }

  // ── Password toggle ──────────────────────────────────────────────────────

  /** Click the show/hide password toggle icon. */
  async togglePasswordVisibility() {
    await this._get('passwordToggleIcon').click();
  }

  /**
   * Return the current value of the `type` attribute on the password input
   * (either "password" or "text").
   * @returns {Promise<string>}
   */
  async getPasswordInputType() {
    return this._get('passwordInput').evaluate((el) => el.type);
  }

  // ── Locator accessors (for assertions in specs) ──────────────────────────

  /** Returns the error message Locator for use with expect(). */
  getErrorMessage() {
    return this._get('errorMessage');
  }

  /** Returns the form container Locator for use with expect(). */
  getFormContainer() {
    return this._get('formContainer');
  }

  /** Returns the success message Locator for use with expect(). */
  getSuccessMessage() {
    return this._get('successMessage');
  }

  /** Returns the Log In submit button Locator for use with expect(). */
  getLogInButton() {
    return this._get('logInButton');
  }

  /** Returns the site logo header Locator for use with expect(). */
  getSiteLogo() {
    return this._get('siteLogoHeader');
  }

  // ── Utilities ────────────────────────────────────────────────────────────

  /**
   * Inject an item into localStorage before the page script runs.
   * Useful for simulating an already-authenticated session.
   * @param {string} key
   * @param {string} value
   */
  async injectLocalStorage(key, value) {
    await this.page.evaluate(
      ([k, v]) => window.localStorage.setItem(k, v),
      [key, value]
    );
  }
}

module.exports = { LoginPage };
