import { type APIRequestContext, type APIResponse } from '@playwright/test';
import { BaseApiService } from '../base/BaseApiService';

export interface CreateOrderPayload {
  userId: string;
  items: Array<{ productId: string; quantity: number }>;
}

export class OrdersService extends BaseApiService {
  constructor(request: APIRequestContext) {
    super(request);
  }

  async getOrder(orderId: string): Promise<APIResponse> {
    return this.request.get(`/orders/${orderId}`);
  }

  async createOrder(payload: CreateOrderPayload): Promise<APIResponse> {
    return this.request.post('/orders', { data: payload });
  }

  async cancelOrder(orderId: string): Promise<APIResponse> {
    return this.request.delete(`/orders/${orderId}`);
  }

  async listOrders(userId: string): Promise<APIResponse> {
    return this.request.get('/orders', { params: { userId } });
  }
}
