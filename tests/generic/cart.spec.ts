import { test, expect } from '../../src/fixtures/pages.fixture';

test.describe('Cart and Checkout', () => {
  test('user can add a product to cart and complete checkout', async ({ page, testData, loginPage, inventoryPage, cartPage, checkoutStepOnePage, checkoutStepTwoPage, checkoutCompletePage }) => {
    const user = testData<{ username: string; password: string }>('users');

    // Step 1: Log in with credentials
    await loginPage.login(user.username, user.password);

    // Step 2: Add the first product on the inventory page to the cart
    await inventoryPage.addFirstProductToCart();

    // Step 3: Click the cart icon to open the cart
    await inventoryPage.openCart();

    // Step 4: Click Checkout
    await cartPage.checkoutButton.click();

    // Step 5: Fill in first name, last name, and postal code
    await checkoutStepOnePage.fillShippingInfo('John', 'Doe', '12345');

    // Step 6: Click Continue
    await checkoutStepOnePage.continueButton.click();

    // Step 7: Click Finish to complete the order
    await checkoutStepTwoPage.finishButton.click();

    // Step 8: Assert the order confirmation message is displayed
    const confirmationMessage = await checkoutCompletePage.getConfirmationMessage();
    expect(confirmationMessage).toContain('Thank you for your order!');
  });
});
