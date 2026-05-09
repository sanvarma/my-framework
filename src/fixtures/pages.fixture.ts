import { test as base } from './base.fixture';
import type { Page } from '@playwright/test';
import { LoginPage } from '../pages/common/LoginPage';
import { InventoryPage } from '../pages/common/InventoryPage';
import { CartPage } from '../pages/common/CartPage';
import { CheckoutPage } from '../pages/common/CheckoutPage';
import { CheckoutCompletePage } from '../pages/common/CheckoutCompletePage';
import { CheckoutOverviewPage } from '../pages/common/CheckoutOverviewPage';

type PageFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  checkoutCompletePage: CheckoutCompletePage;
  checkoutOverviewPage: CheckoutOverviewPage;
};

9
const loginPageByLocale: Partial<Record<string, new (p: Page) => LoginPage>> = {};

const inventoryPageByLocale: Partial<Record<string, new (p: Page) => InventoryPage>> = {};

const cartPageByLocale: Partial<Record<string, new (p: Page) => CartPage>> = {};

const checkoutPageByLocale: Partial<Record<string, new (p: Page) => CheckoutPage>> = {};

const checkoutCompletePageByLocale: Partial<Record<string, new (p: Page) => CheckoutCompletePage>> = {};

const checkoutOverviewPageByLocale: Partial<Record<string, new (p: Page) => CheckoutOverviewPage>> = {};










export const test = base.extend<PageFixtures>({
  loginPage: async ({ page, appLocale }, use) => {
        const Cls = loginPageByLocale[appLocale] ?? LoginPage;
        await use(new Cls(page));
      },
  inventoryPage: async ({ page, appLocale }, use) => {
        const Cls = inventoryPageByLocale[appLocale] ?? InventoryPage;
        await use(new Cls(page));
      },
  cartPage: async ({ page, appLocale }, use) => {
        const Cls = cartPageByLocale[appLocale] ?? CartPage;
        await use(new Cls(page));
      },
  checkoutPage: async ({ page, appLocale }, use) => {
        const Cls = checkoutPageByLocale[appLocale] ?? CheckoutPage;
        await use(new Cls(page));
      },
  checkoutCompletePage: async ({ page, appLocale }, use) => {
        const Cls = checkoutCompletePageByLocale[appLocale] ?? CheckoutCompletePage;
        await use(new Cls(page));
      },
  checkoutOverviewPage: async ({ page, appLocale }, use) => {
        const Cls = checkoutOverviewPageByLocale[appLocale] ?? CheckoutOverviewPage;
        await use(new Cls(page));
      }
});

export { expect } from '@playwright/test';