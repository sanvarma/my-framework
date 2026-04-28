import { test, type Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';

export class CheckoutPage extends BasePage {
  readonly continueButton = this.loc('[data-test="continue-btn"]');
  readonly promoCodeInput = this.loc('[data-test="promo-code-input"]');
  readonly orderTotal     = this.loc('[data-test="order-total"]');

  constructor(page: Page) {
    super(page);
  }

  override async goto() {
    await super.goto('/checkout');
    await this.waitForReady();
  }

  async applyPromoCode(code: string) {
    await test.step(`Apply promo code "${code}"`, async () => {
      await this.promoCodeInput.fill(code);
      await this.loc('[data-test="apply-promo-btn"]').click();
    });
  }

  async continue() {
    await test.step('Continue to next step', async () => {
      await this.continueButton.click();
    });
  }
}
