import { ApiError, apiRequest } from './api';

export interface BackendBagItem {
  id: number;
  shopper_id: number;
  product_variant_id: number;
  product_id: number;
  option_name: string;
  variant: string | null;
  quantity: number;
}

interface BagItemResponse {
  id: number;
  shopper_id: number;
  product_variant_id: number;
  product_variant?: {
    option_name?: string | null;
    option_value?: string | null;
    product_id?: number;
    product?: { id?: number } | null;
  } | null;
  productVariant?: {
    option_name?: string | null;
    option_value?: string | null;
    product_id?: number;
    product?: { id?: number } | null;
  } | null;
}

function mapBagItem(item: BagItemResponse): BackendBagItem {
  const variant = item.product_variant ?? item.productVariant;
  const productId = Number(variant?.product_id ?? variant?.product?.id);
  if (!Number.isInteger(item.id)
    || !Number.isInteger(item.shopper_id)
    || !Number.isInteger(item.product_variant_id)
    || !Number.isInteger(productId)) {
    throw new ApiError(0, 'NEXORA returned an incomplete shopping bag. Please refresh and try again.', {}, 'invalid-response');
  }

  return {
    id: item.id,
    shopper_id: item.shopper_id,
    product_variant_id: item.product_variant_id,
    product_id: productId,
    option_name: variant?.option_name ?? '',
    variant: variant?.option_value ?? null,
    quantity: 1,
  };
}

export async function fetchBagItems(): Promise<BackendBagItem[]> {
  const data = await apiRequest<{ items?: BagItemResponse[] }>('/api/bag');
  return (data.items ?? []).map(mapBagItem);
}

export async function addBagItem(productVariantId: string | number): Promise<BackendBagItem> {
  const parsedVariantId = Number(productVariantId);
  if (!Number.isInteger(parsedVariantId) || parsedVariantId <= 0) {
    throw new Error('Select an available product option before adding it to your bag.');
  }
  const data = await apiRequest<{
    item: BagItemResponse;
  }>('/api/bag', {
    method: 'POST',
    body: JSON.stringify({
      product_variant_id: parsedVariantId,
    }),
  });

  return mapBagItem(data.item);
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
