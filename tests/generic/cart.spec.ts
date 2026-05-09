import { test, expect } from '../../src/fixtures/pages.fixture';

test.describe('Cart and Checkout', () => {
  test('user can add a product to cart and complete checkout', async ({ page, testData, loginPage, inventoryPage, cartPage, checkoutPage, checkoutOverviewPage, checkoutCompletePage }) => {
    const user = testData<{ username: string; password: string }>('users');
    await loginPage.login(user.username, user.password);
    await inventoryPage.addFirstProductToCart();
    await inventoryPage.cartIcon.click();
    await cartPage.checkoutButton.click();
    await checkoutPage.fillShippingInfo('John', 'Doe', '12345');
    await checkoutPage.continueButton.click();
    await checkoutOverviewPage.finishButton.click();
    await expect(checkoutCompletePage.confirmationMessage).toContainText('Thank you for your order!');
  });
  test('user can remove a product from the cart', async ({ page, testData, loginPage, inventoryPage, cartPage }) => {
    const user = testData<{ username: string; password: string }>('users');
        await loginPage.login(user.username, user.password);
        await inventoryPage.addFirstProductToCart();
        await expect(inventoryPage.cartBadge).toContainText('1');
        await inventoryPage.cartIcon.click();
        await cartPage.removeButton.click();
        await expect(cartPage.cartItems).toHaveCount(0);
  });
});
