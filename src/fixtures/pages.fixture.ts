import { test as base } from './base.fixture';
import type { Page } from '@playwright/test';
import { LoginPage } from '../pages/common/LoginPage';
import { InventoryPage } from '../pages/common/InventoryPage';
import { CartPage } from '../pages/common/CartPage';
import { CheckoutStepOnePage } from '../pages/common/CheckoutStepOnePage';
import { CheckoutStepTwoPage } from '../pages/common/CheckoutStepTwoPage';
import { CheckoutCompletePage } from '../pages/common/CheckoutCompletePage';

type PageFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutStepOnePage: CheckoutStepOnePage;
  checkoutStepTwoPage: CheckoutStepTwoPage;
  checkoutCompletePage: CheckoutCompletePage;
 };

const loginPageByLocale: Partial<Record<string, new (p: Page) => LoginPage>> = {};

const inventoryPageByLocale: Partial<Record<string, new (p: Page) => InventoryPage>> = {};

const cartPageByLocale: Partial<Record<string, new (p: Page) => CartPage>> = {};

const checkoutStepOnePageByLocale: Partial<Record<string, new (p: Page) => CheckoutStepOnePage>> = {};

const checkoutStepTwoPageByLocale: Partial<Record<string, new (p: Page) => CheckoutStepTwoPage>> = {};

const checkoutCompletePageByLocale: Partial<Record<string, new (p: Page) => CheckoutCompletePage>> = {};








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
  checkoutStepOnePage: async ({ page, appLocale }, use) => {
        const Cls = checkoutStepOnePageByLocale[appLocale] ?? CheckoutStepOnePage;
        await use(new Cls(page));
      },
  checkoutStepTwoPage: async ({ page, appLocale }, use) => {
        const Cls = checkoutStepTwoPageByLocale[appLocale] ?? CheckoutStepTwoPage;
        await use(new Cls(page));
      },
  checkoutCompletePage: async ({ page, appLocale }, use) => {
        const Cls = checkoutCompletePageByLocale[appLocale] ?? CheckoutCompletePage;
        await use(new Cls(page));
      }
});

export { expect } from '@playwright/test';
