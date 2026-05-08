import { type Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';

export class CartPage extends BasePage {
  readonly checkoutButton = this.loc("button[data-test='checkout']");

  constructor(page: Page) {
    super(page);
  }

  override async goto() {
    await super.goto('/cart.html');
    await this.waitForReady();
  }
}
