import { type Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';

export class CheckoutOverviewPage extends BasePage {
  readonly finishButton = this.loc("button[data-test='finish']");

  constructor(page: Page) {
    super(page);
  }

  override async goto() {
    const basePage = this as any;
    basePage.goto('/checkout-step-two.html');
    this.waitForReady();
  }
}
