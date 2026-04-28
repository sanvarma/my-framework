import { type APIRequestContext } from '@playwright/test';
import { test as base } from './base.fixture';
import { OrdersService } from '../api/common/OrdersService';
import { OrdersService as ESPROrdersService } from '../api/locales/es-pr/OrdersService';

// Per-service locale override maps.
// Add an entry here when a locale needs a different class; fall back to common otherwise.
const ordersByLocale: Partial<Record<string, new (r: APIRequestContext) => OrdersService>> = {
  'es-pr': ESPROrdersService,
};

type ApiFixtures = {
  ordersService: OrdersService;
};

export const test = base.extend<ApiFixtures>({
  ordersService: async ({ request, appLocale }, use) => {
    const Cls = ordersByLocale[appLocale] ?? OrdersService;
    await use(new Cls(request));
  },
});

export { expect } from '@playwright/test';
