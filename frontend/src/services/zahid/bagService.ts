import { ApiError, apiRequest } from './api';

export interface BackendBagItem {
  id: number;
  shopper_id: number;
  product_variant_id: number;
  product_id: number;
  option_name: string;
  variant: string | null;
  variant_stock: number;
  product: {
    name: string;
    price: number;
    old_price: number | null;
    image_url: string | null;
    status: string;
    store_id: number;
    store_name: string;
  };
  quantity: number;
}

interface BagItemResponse {
  id: number;
  shopper_id: number;
  product_variant_id: number;
  quantity?: number;
  product_variant?: {
    option_name?: string | null;
    option_value?: string | null;
    stock?: number | null;
    product_id?: number;
    product?: {
      id?: number;
      Id_stores?: number;
      name?: string;
      price?: number | string;
      old_price?: number | string | null;
      image_url?: string | null;
      status?: string;
      store?: { Id_stores?: number; name?: string } | null;
    } | null;
  } | null;
  productVariant?: {
    option_name?: string | null;
    option_value?: string | null;
    stock?: number | null;
    product_id?: number;
    product?: {
      id?: number;
      Id_stores?: number;
      name?: string;
      price?: number | string;
      old_price?: number | string | null;
      image_url?: string | null;
      status?: string;
      store?: { Id_stores?: number; name?: string } | null;
    } | null;
  } | null;
}

function mapBagItem(item: BagItemResponse): BackendBagItem {
  const variant = item.product_variant ?? item.productVariant;
  const product = variant?.product;
  const productId = Number(variant?.product_id ?? product?.id);
  const storeId = Number(product?.Id_stores ?? product?.store?.Id_stores);
  if (!Number.isInteger(item.id)
    || !Number.isInteger(item.shopper_id)
    || !Number.isInteger(item.product_variant_id)
    || !Number.isInteger(productId)
    || !Number.isInteger(storeId)) {
    throw new ApiError(0, 'NEXORA returned an incomplete shopping bag. Please refresh and try again.', {}, 'invalid-response');
  }
  const quantity = Number(item.quantity ?? 1);
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new ApiError(0, 'NEXORA returned an invalid shopping bag quantity. Please refresh and try again.', {}, 'invalid-response');
  }

  return {
    id: item.id,
    shopper_id: item.shopper_id,
    product_variant_id: item.product_variant_id,
    product_id: productId,
    option_name: variant?.option_name ?? '',
    variant: variant?.option_value ?? null,
    variant_stock: Number(variant?.stock ?? 0),
    product: {
      name: product?.name ?? `Product #${productId}`,
      price: Number(product?.price ?? 0),
      old_price: product?.old_price == null ? null : Number(product.old_price),
      image_url: product?.image_url ?? null,
      status: product?.status ?? 'unavailable',
      store_id: storeId,
      store_name: product?.store?.name ?? 'Independent store',
    },
    quantity,
  };
}

export async function fetchBagItems(): Promise<BackendBagItem[]> {
  const data = await apiRequest<{ items?: BagItemResponse[] }>('/api/bag');
  return (data.items ?? []).map(mapBagItem);
}

export async function addBagItem(
  productVariantId: string | number,
  quantity = 1,
): Promise<BackendBagItem> {
  const parsedVariantId = Number(productVariantId);
  if (!Number.isInteger(parsedVariantId) || parsedVariantId <= 0
    || !Number.isInteger(quantity) || quantity < 1) {
    throw new Error('Select an available product option before adding it to your bag.');
  }
  const data = await apiRequest<{
    item: BagItemResponse;
  }>('/api/bag', {
    method: 'POST',
    body: JSON.stringify({
      product_variant_id: parsedVariantId,
      quantity,
    }),
  });

  return mapBagItem(data.item);
}

export async function updateBagItemQuantity(bagItemId: number, quantity: number): Promise<BackendBagItem> {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error('Bag quantity must be at least one.');
  }
  const data = await apiRequest<{ item: BagItemResponse }>(`/api/bag/${bagItemId}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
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
