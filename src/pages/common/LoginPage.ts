import { type Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';

export class LoginPage extends BasePage {
  readonly pageTitle = this.page.getByRole('heading', { level: 1 });

  constructor(page: Page) {
    super(page);
  }

  override async goto() {
    await super.goto('/login');
    await this.waitForReady();
  }
}
