import { type Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';

export class CheckoutStepTwoPage extends BasePage {
  readonly finishButton = this.loc("button[data-test='finish']");

  constructor(page: Page) {
    super(page);
  }

  override async goto() {
    await super.goto('/checkout-step-two.html');
    await this.waitForReady();
  }
}
