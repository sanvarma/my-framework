import { test, expect } from '../../src/fixtures/pages.fixture';

test.describe('Products', () => {
  test('user can sort products by price low to high', async ({ page, loginPage, inventoryPage, testData }) => {
    const users = testData('users');
    const standardUser = users[0]; // Get the first user (standard_user)

    await loginPage.login('standard_user', 'secret_sauce');

    await inventoryPage.sortByOption('Price (low to high)');

    const prices = await inventoryPage.getProductPrices();
    expect(prices.length).toBeGreaterThan(0);
    expect(prices[0]).toBeLessThanOrEqual(prices[prices.length - 1]);
  });
});
