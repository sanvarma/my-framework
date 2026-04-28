import { type Page } from '@playwright/test';
import { test as base } from './base.fixture';
import { LoginPage } from '../pages/common/LoginPage';
import { CheckoutPage } from '../pages/common/CheckoutPage';
import { CheckoutPage as ESPRCheckoutPage } from '../pages/locales/es-pr/CheckoutPage';

// Per-page-object locale override maps.
// Add an entry here when a locale needs a different class; fall back to common otherwise.
const checkoutByLocale: Partial<Record<string, new (p: Page) => CheckoutPage>> = {
  'es-pr': ESPRCheckoutPage,
};

type PageFixtures = {
  loginPage: LoginPage;
  checkoutPage: CheckoutPage;
};

export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  checkoutPage: async ({ page, appLocale }, use) => {
    const Cls = checkoutByLocale[appLocale] ?? CheckoutPage;
    await use(new Cls(page));
  },
});

export { expect } from '@playwright/test';
