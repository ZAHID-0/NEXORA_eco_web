import { apiRequest } from './api';

export interface BackendBagItem {
  id: number;
  user_id: number;
  product_id: number;
  variant: string | null;
  quantity: number;
}

export async function fetchBagItems(): Promise<BackendBagItem[]> {
  const data = await apiRequest<{
    items?: Array<{
      id: number;
      user_id: number;
      product_variant_id: number;
      productVariant?: {
        option_value?: string | null;
        product_id?: number;
        product?: { id?: number } | null;
      } | null;
    }>;
  }>('/api/bag');

  return (data.items ?? []).map((item) => ({
    id: item.id,
    user_id: item.user_id,
    product_id: Number(item.productVariant?.product_id ?? item.productVariant?.product?.id ?? 0),
    variant: item.productVariant?.option_value ?? null,
    quantity: 1,
  }));
}

export async function addBagItem(
  productId: string | number,
  quantity = 1,
  variant?: string,
): Promise<BackendBagItem> {
  void quantity;
  const product = await apiRequest<{
    selectedProduct: {
      variants?: Array<{ id: number; option_name: string; option_value: string }>;
    };
  }>(`/api/products/${Number(productId)}`);

  const variants = product.selectedProduct.variants ?? [];
  const selectedVariant = variant
    ? variants.find((item) => item.option_name === 'color' && item.option_value === variant)
      ?? variants[0]
    : variants[0];

  if (!selectedVariant) {
    throw new Error('This product has no selectable variant.');
  }

  const data = await apiRequest<{
    item: {
      id: number;
      user_id: number;
      product_variant_id: number;
      productVariant?: {
        option_value?: string | null;
        product_id?: number;
        product?: { id?: number } | null;
      } | null;
    };
  }>('/api/bag', {
    method: 'POST',
    body: JSON.stringify({
      product_variant_id: selectedVariant.id,
    }),
  });

  return {
    id: data.item.id,
    user_id: data.item.user_id,
    product_id: Number(productId),
    variant: data.item.productVariant?.option_value ?? variant?.trim() ?? null,
    quantity: 1,
  };
}

export async function updateBagItem(bagItemId: number, quantity: number): Promise<BackendBagItem> {
  void bagItemId;
  void quantity;
  throw new Error('Bag quantities are not stored by the backend.');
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
