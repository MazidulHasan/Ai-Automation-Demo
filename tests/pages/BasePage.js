// Base class every page object extends.
// Keep this minimal — feature behavior belongs in the subclass.

class BasePage {
  constructor(page) {
    this.page = page;
    this.path = '/';
  }

  async goto(pathOverride) {
    const target = pathOverride ?? this.path;
    await this.page.goto(target);
  }

  async title() {
    return this.page.title();
  }

  async url() {
    return this.page.url();
  }
}

module.exports = { BasePage };
