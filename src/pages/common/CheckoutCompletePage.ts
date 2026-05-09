import { type Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';

export class CheckoutCompletePage extends BasePage {
  readonly confirmationMessage = this.loc("text=Thank you for your order!");
  readonly backHomeButton = this.loc("button[data-test='back-to-products']");

  constructor(page: Page) {
    super(page);
  }

  override async goto() {
    const basePage = this as any;
    basePage.goto('/checkout-complete.html');
    this.waitForReady();
  }
}
