import { test, expect } from '../../../src/fixtures/pages.fixture';

// Serial: tests within this describe run sequentially in one worker.
test.describe.configure({ mode: 'serial' });

test.describe('Checkout — es-pr specific', () => {
  test('checkout page loads with localized continue button', async ({ checkoutPage }) => {
    await checkoutPage.goto();
    await expect(checkoutPage.continueButton).toBeVisible();
  });

  test('order total is displayed', async ({ checkoutPage }) => {
    await checkoutPage.goto();
    await expect(checkoutPage.orderTotal).toBeVisible();
  });
});
