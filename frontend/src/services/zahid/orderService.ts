import type { BackendOrder } from '../../types/zahid';
import { apiRequest } from './api';

export interface CreateOrderItemInput {
  product_id: number;
  quantity: number;
  total: number;
}

export function fetchBackendOrders(): Promise<BackendOrder[]> {
  return apiRequest<BackendOrder[]>('/api/orders');
}

export function createBackendOrder(payload: {
  store_id: number;
  shipping_fee: number;
  country: string;
  shipping_name?: string;
  shipping_street?: string;
  shipping_city?: string;
  shipping_postal_code?: string;
  items: Array<{ product_variant_id: number; quantity: number }>;
  clear_bag?: boolean;
}): Promise<BackendOrder> {
  return apiRequest<BackendOrder>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function createBackendPayment(
  orderId: number,
  payload: { provider: 'card' | 'cod'; amount: number; currency?: string },
): Promise<{ payment: unknown }> {
  return apiRequest<{ payment: unknown }>(`/api/orders/${orderId}/payments`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateBackendOrderStatus(
  orderId: number,
  status: 'processing' | 'shipped' | 'completed' | 'cancelled',
): Promise<BackendOrder> {
  return apiRequest<BackendOrder>(`/api/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}
