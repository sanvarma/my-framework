import { type Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';

export class InventoryPage extends BasePage {
  readonly productGrid = this.loc("select[data-test='product-sort-container']");
  /** Product sort dropdown */
  readonly sortDropdown = this.loc("select[data-test='product-sort-container']");
  /** Product price elements */
  readonly productPrices = this.loc(".inventory_item_price");
  /** Shopping cart icon/link in header */
  readonly cartIcon = this.loc("a[data-test='shopping-cart-link']");
  /** Add to cart button for the first product */
  readonly addToCartButton = this.loc("button[data-test='add-to-cart-sauce-labs-backpack']");
  /** Cart item count badge */
  readonly cartBadge = this.loc("span[data-test='shopping-cart-badge']");

  constructor(page: Page) {
    super(page);
  }

  override async goto() {
    await super.goto('/inventory.html');
    await this.waitForReady();
  }

  async sortByOption(option: string): Promise<void> {
    await this.sortDropdown.selectOption(option);
  }

  async getProductPrices(): Promise<number[]> {
    const priceElements = await this.productPrices.all();
    const prices: number[] = [];
    for (const element of priceElements) {
      const text = await element.textContent();
      if (text) {
        const price = parseFloat(text.replace('$', ''));
        prices.push(price);
      }
    }
    return prices;
  }

  async addFirstProductToCart(): Promise<void> {
    await this.addToCartButton.click();
  }
}
