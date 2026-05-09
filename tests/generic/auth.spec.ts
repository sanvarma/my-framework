import { test, expect } from '../../src/fixtures/pages.fixture';

test.describe('Authentication', () => {
  test('user can log in with valid credentials', async ({ page, loginPage, inventoryPage, testData }) => {
    const user = testData<{ username: string; password: string }>('users');
      await loginPage.login(user.username, user.password);
      await expect(page).toHaveURL(/inventory\.html/);
      await expect(inventoryPage.productGrid).toBeVisible();
  });
});
