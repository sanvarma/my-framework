import { test, expect } from '../../src/fixtures/pages.fixture';

type User = { locale: string; username: string; password: string };

test('login page loads for first user', async ({ page, loginPage, testData }) => {
  const user = testData<User>('users');
  await test.step(`navigate as ${user.username}`, async () => {
    await loginPage.goto();
    await expect(page).toHaveTitle(/.+/);
  });
});

test('login page loads for second user', async ({ page, loginPage, testData }) => {
  const user = testData<User>('users');
  await test.step(`navigate as ${user.username}`, async () => {
    await loginPage.goto();
    await expect(page).toHaveTitle(/.+/);
  });
});
