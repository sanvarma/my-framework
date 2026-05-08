import { type Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';

export class CheckoutCompletePage extends BasePage {
  readonly confirmationMessage = this.loc(".complete-header");

  constructor(page: Page) {
    super(page);
  }

  override async goto() {
    await super.goto('/checkout-complete.html');
    await this.waitForReady();
  }

  async getConfirmationMessage(): Promise<string> {
    return await this.confirmationMessage.textContent();
  }
}
