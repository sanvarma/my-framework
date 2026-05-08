import { type Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';

export class CheckoutStepOnePage extends BasePage {
  readonly firstNameInput = this.loc("input[data-test='firstName']");
  readonly lastNameInput = this.loc("input[data-test='lastName']");
  readonly postalCodeInput = this.loc("input[data-test='postalCode']");
  readonly continueButton = this.loc("input[data-test='continue']");

  constructor(page: Page) {
    super(page);
  }

  override async goto() {
    await super.goto('/checkout-step-one.html');
    await this.waitForReady();
  }

  async fillShippingInfo(firstName: string, lastName: string, postalCode: string): Promise<void> {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
  }
}
