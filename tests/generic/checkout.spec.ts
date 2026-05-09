import { test, expect } from '../../src/fixtures/pages.fixture';

test.describe('Checkout', () => {
  test('user sees error when submitting checkout with missing information', async ({ page, loginPage, inventoryPage, cartPage, checkoutPage, testData }) => {
    const user = testData<{ username: string; password: string }>('users');

    await loginPage.login(user.username, user.password);
    await inventoryPage.addFirstProductToCart();
    await inventoryPage.cartIcon.click();
    await cartPage.checkoutButton.click();
    await checkoutPage.continueButton.click();

    await expect(checkoutPage.errorMessage).toBeVisible();
  });
});
