import { type Page } from '@playwright/test';

export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  async goto(path = '') {
    await this.page.goto(path);
  }

  protected loc(selector: string) {
    return this.page.locator(selector);
  }

  async waitForReady() {
    await this.page.waitForLoadState('domcontentloaded');
  }
}
