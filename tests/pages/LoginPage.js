// tests/pages/LoginPage.js
// Page object for https://www.saucedemo.com/ (login screen).
// All locators are derived from tests/locators/login-page.locators.json via loadLocators.

const { BasePage } = require('./BasePage');
const { loadLocators } = require('../utils/locator-loader');

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.path = 'https://www.saucedemo.com/';

    const L = loadLocators('login-page');

    // --- form fields ---
    this.usernameInput      = L.byPlaceholder(page, 'usernameInput');
    this.passwordInput      = L.byPlaceholder(page, 'passwordInput');
    this.loginButton        = L.byRole(page, 'loginButton');

    // --- feedback elements ---
    this.errorBanner        = L.byTestId(page, 'errorBanner');
    this.errorDismissButton = L.byTestId(page, 'errorDismissButton');

    // --- static text ---
    this.pageTitle          = L.byText(page, 'pageTitle');
  }

  /** Navigate to the login page. */
  async goto() {
    await this.page.goto(this.path);
  }

  /**
   * Fill in credentials and click Login.
   * @param {string} username
   * @param {string} password
   */
  async signIn(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  /**
   * Fill only the username field (leave password empty).
   * @param {string} username
   */
  async fillUsername(username) {
    await this.usernameInput.fill(username);
  }

  /**
   * Fill only the password field (leave username empty).
   * @param {string} password
   */
  async fillPassword(password) {
    await this.passwordInput.fill(password);
  }

  /** Click the Login button without filling any fields. */
  async clickLogin() {
    await this.loginButton.click();
  }

  /** Click the close (X) button inside the error banner to dismiss it. */
  async dismissError() {
    await this.errorDismissButton.click();
  }

  /**
   * Return the `type` attribute of the password input so specs can assert masking.
   * @returns {Promise<string|null>}
   */
  async getPasswordInputType() {
    return this.passwordInput.getAttribute('type');
  }

  /**
   * Return the CSS class list of the username input element.
   * @returns {Promise<string|null>}
   */
  async getUsernameInputClass() {
    return this.usernameInput.getAttribute('class');
  }

  /**
   * Return the CSS class list of the password input element.
   * @returns {Promise<string|null>}
   */
  async getPasswordInputClass() {
    return this.passwordInput.getAttribute('class');
  }
}

module.exports = { LoginPage };
