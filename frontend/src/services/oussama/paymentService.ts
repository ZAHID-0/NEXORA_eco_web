import { apiRequest } from '../zahid/api';

export interface BackendPayment {
  id: number;
  order_id: number;
  provider: 'card' | 'cod';
  provider_reference: string | null;
  amount: number | string;
  currency: string;
  status: string;
  paid_at: string | null;
}

export function fetchBackendPayments(orderId: number): Promise<{ payments: BackendPayment[] }> {
  return apiRequest<{ payments: BackendPayment[] }>(`/api/orders/${orderId}/payments`);
}

export function createBackendPayment(
  orderId: number,
  payload: { provider: 'cod'; amount: number; currency: 'MAD' },
): Promise<{ payment: BackendPayment; message: string }> {
  return apiRequest<{ payment: BackendPayment; message: string }>(`/api/orders/${orderId}/payments`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
