import { test, type Page } from '@playwright/test';
import { CheckoutPage as CommonCheckoutPage } from '../../common/CheckoutPage';

export class CheckoutPage extends CommonCheckoutPage {
  // Puerto Rico's QA environment uses a localized data-test attribute on the CTA.
  override readonly continueButton = this.loc('[data-test="continuar-btn"]');

  constructor(page: Page) {
    super(page);
  }

  // PR checkout requires opting into tax-exempt status before a promo code is accepted.
  override async applyPromoCode(code: string) {
    await test.step(`Apply promo code "${code}" (es-pr)`, async () => {
      await this.loc('[data-test="tax-exempt-toggle"]').check();
      await this.promoCodeInput.fill(code);
      await this.loc('[data-test="apply-promo-btn"]').click();
    });
  }
}
