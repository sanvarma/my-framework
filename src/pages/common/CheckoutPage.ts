import { type Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';

export class CheckoutPage extends BasePage {
  readonly firstNameField = this.loc("input[data-test='firstName']");
  readonly lastNameField = this.loc("input[data-test='lastName']");
  readonly postalCodeField = this.loc("input[data-test='postalCode']");
  readonly continueButton = this.loc("input[data-test='continue']");
  /** Error message displayed when required fields are missing */
  readonly errorMessage = this.loc("h3[data-test='error']");

  constructor(page: Page) {
    super(page);
  }

  override async goto() {
    const basePage = this as any;
    basePage.goto('/checkout-step-one.html');
    this.waitForReady();
  }

  async fillShippingInfo(firstName: string, lastName: string, postalCode: string): Promise<void> {
    await this.firstNameField.fill(firstName);
    await this.lastNameField.fill(lastName);
    await this.postalCodeField.fill(postalCode);
  }
}
