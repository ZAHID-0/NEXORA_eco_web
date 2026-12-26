import type { BackendOrder } from '../../types/zahid';
import { apiRequest } from './api';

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
}): Promise<BackendOrder> {
  return apiRequest<BackendOrder>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
