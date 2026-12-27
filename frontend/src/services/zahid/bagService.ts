import { apiRequest } from './api';

export interface BackendBagItem {
  id: number;
  user_id: number;
  product_id: number;
  variant: string | null;
  quantity: number;
}

export async function fetchBagItems(): Promise<BackendBagItem[]> {
  const data = await apiRequest<{ items?: BackendBagItem[] }>('/api/bag');
  return data.items ?? [];
}

export async function addBagItem(
  productId: string | number,
  quantity = 1,
  variant?: string,
): Promise<BackendBagItem> {
  const data = await apiRequest<{ item: BackendBagItem }>('/api/bag', {
    method: 'POST',
    body: JSON.stringify({
      product_id: Number(productId),
      quantity,
      variant: variant?.trim() || null,
    }),
  });
  return data.item;
}

export async function updateBagItem(bagItemId: number, quantity: number): Promise<BackendBagItem> {
  const data = await apiRequest<{ item: BackendBagItem }>(`/api/bag/${bagItemId}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  });
  return data.item;
}

export async function removeBagItem(bagItemId: number): Promise<void> {
  await apiRequest<{ successMsg: string }>(`/api/bag/${bagItemId}`, {
    method: 'DELETE',
  });
}

export async function clearBackendBag(): Promise<void> {
  await apiRequest<{ successMsg: string }>('/api/bag', {
    method: 'DELETE',
  });
}
