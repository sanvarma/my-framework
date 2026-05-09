import { type Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';

export class CartPage extends BasePage {
  readonly checkoutButton = this.loc("button[data-test='checkout']");
  /** Remove button for product in cart */
  readonly removeButton = this.loc("button[data-test='remove-sauce-labs-backpack']");
  /** Cart item list container */
  readonly cartItems = this.loc("div[data-test='cart-list'] .cart_item");

  constructor(page: Page) {
    super(page);
  }

  override async goto() {
    const basePage = this as any;
    basePage.goto('/cart.html');
    this.waitForReady();
  }
}
