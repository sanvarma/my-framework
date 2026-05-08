import { type Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';

export class InventoryPage extends BasePage {
  readonly firstProductAddButton = this.loc("button[data-test='add-to-cart-sauce-labs-backpack']");
  readonly cartIcon = this.loc(".shopping_cart_link");

  constructor(page: Page) {
    super(page);
  }

  override async goto() {
    await super.goto('/inventory.html');
    await this.waitForReady();
  }

  async addFirstProductToCart(): Promise<void> {
    await this.firstProductAddButton.click();
  }

  async openCart(): Promise<void> {
    await this.cartIcon.click();
  }
}
