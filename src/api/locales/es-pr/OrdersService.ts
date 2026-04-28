import { type APIRequestContext, type APIResponse } from '@playwright/test';
import { OrdersService as CommonOrdersService } from '../../common/OrdersService';

// es-pr stores orders under a locale-specific path and uses a different
// data shape for multi-locale accounts (orderId prefixed with locale code).
export class OrdersService extends CommonOrdersService {
  constructor(request: APIRequestContext) {
    super(request);
  }

  override async getOrder(orderId: string): Promise<APIResponse> {
    return this.request.get(`/es-pr/orders/${orderId}`);
  }

  override async listOrders(userId: string): Promise<APIResponse> {
    return this.request.get('/es-pr/orders', { params: { userId } });
  }
}
