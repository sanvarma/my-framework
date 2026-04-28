import { test, expect } from '../../../../src/fixtures/api.fixture';

type Order = { orderId: string; userId: string };

// Serial: locale-specific order state must not interleave across tests.
test.describe.configure({ mode: 'serial' });

test.describe('Orders — es-pr specific', () => {
  test('list orders uses es-pr path', async ({ ordersService, testData }) => {
    const { userId } = testData<Order>('orders');
    const response = await ordersService.listOrders(userId);
    expect(response.status()).toBe(200);
    expect(response.url()).toContain('/es-pr/orders');
  });

  test('get order uses es-pr path', async ({ ordersService, testData }) => {
    const { orderId } = testData<Order>('orders');
    const response = await ordersService.getOrder(orderId);
    expect(response.status()).toBe(200);
    expect(response.url()).toContain('/es-pr/orders/');
  });
});
