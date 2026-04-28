import { test, expect } from '../../../src/fixtures/api.fixture';

type Order = { orderId: string; userId: string };

test('list orders returns 200', async ({ ordersService, testData }) => {
  const { userId } = testData<Order>('orders');
  const response = await ordersService.listOrders(userId);
  expect(response.status()).toBe(200);
});

test('get order returns 200', async ({ ordersService, testData }) => {
  const { orderId } = testData<Order>('orders');
  const response = await ordersService.getOrder(orderId);
  expect(response.status()).toBe(200);
});

test('create order returns 201', async ({ ordersService, testData }) => {
  const { userId } = testData<Order>('orders');
  const response = await ordersService.createOrder({
    userId,
    items: [{ productId: 'prod-001', quantity: 1 }],
  });
  expect(response.status()).toBe(201);
});

test('cancel order returns 200', async ({ ordersService, testData }) => {
  const { orderId } = testData<Order>('orders');
  const response = await ordersService.cancelOrder(orderId);
  expect(response.status()).toBe(200);
});
