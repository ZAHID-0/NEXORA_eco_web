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
  subtotal: number;
  shipping_fee: number;
  total: number;
  country: string;
  status?: string;
  tracking_number?: string;
  items?: CreateOrderItemInput[];
  clear_bag?: boolean;
}): Promise<BackendOrder> {
  return apiRequest<BackendOrder>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
