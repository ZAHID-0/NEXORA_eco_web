import type { NewProductInput, SellerProduct } from '../../types/oussama';
import type { Product } from '../../types/zahid';
import { ApiError, apiRequest } from '../zahid/api';
import productPlaceholder from '../../assets/placeholders/product.svg';

interface BackendProductVariant {
  id: number;
  option_name: string;
  option_value: string;
  stock?: number | null;
}

export interface BackendProduct {
  id: number;
  Id_stores: number;
  Id_categories?: number | null;
  name: string;
  description?: string | null;
  price: number | string;
  old_price?: number | string | null;
  stock: number;
  image_url?: string | null;
  label?: string | null;
  status?: 'active' | 'draft';
  created_at?: string;
  category?: { Id_categories: number; name: string } | null;
  store?: { Id_stores: number; name: string; city?: string } | null;
  variants?: BackendProductVariant[];
}

export function mapBackendProduct(raw: BackendProduct): SellerProduct {
  const colors = (raw.variants ?? [])
    .filter((v) => v.option_name === 'color')
    .map((v) => v.option_value);

  return {
    id: String(raw.id),
    storeId: String(raw.Id_stores),
    name: raw.name,
    category: raw.category?.name ?? 'General',
    price: Number(raw.price),
    oldPrice: raw.old_price !== null && raw.old_price !== undefined ? Number(raw.old_price) : null,
    colors,
    stock: Number(raw.stock ?? 0),
    image: raw.image_url || productPlaceholder,
    description: raw.description ?? '',
    label: raw.label ?? null,
    status: raw.status === 'draft' ? 'draft' : 'active',
    createdAt: raw.created_at ? raw.created_at.slice(0, 10) : new Date().toISOString().slice(0, 10),
    variants: (raw.variants ?? []).map((variant) => ({
      id: String(variant.id),
      optionName: variant.option_name,
      optionValue: variant.option_value,
      stock: Number(variant.stock ?? 0),
    })),
  };
}

export async function fetchBackendProducts(includeDrafts = false): Promise<Product[]> {
  const data = await apiRequest<{ listOfProducts?: BackendProduct[] }>('/api/products');
  return (data.listOfProducts ?? [])
    .map(mapBackendProduct)
    .filter((product) => includeDrafts || product.status === 'active');
}

export async function fetchBackendStoreProducts(
  storeId: string | number,
  includeDrafts = false,
): Promise<SellerProduct[]> {
  const data = await apiRequest<{ listOfProducts?: BackendProduct[] }>(`/api/stores/${storeId}/products`);
  return (data.listOfProducts ?? [])
    .map(mapBackendProduct)
    .filter((product) => includeDrafts || product.status === 'active');
}

export async function fetchBackendProduct(productId: string | number): Promise<SellerProduct> {
  const data = await apiRequest<{ selectedProduct: BackendProduct }>(`/api/products/${productId}`);
  const product = mapBackendProduct(data.selectedProduct);
  if (product.status !== 'active') {
    throw new ApiError(404, 'This product is not available.');
  }
  return product;
}

export async function createBackendProduct(
  storeId: string | number,
  input: NewProductInput,
): Promise<SellerProduct> {
  const data = await apiRequest<{ product: BackendProduct }>(`/api/stores/${storeId}/products`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return mapBackendProduct(data.product);
}

export async function updateBackendProduct(
  storeId: string | number,
  productId: string | number,
  input: Partial<SellerProduct>,
): Promise<SellerProduct> {
  const data = await apiRequest<{ product: BackendProduct }>(`/api/stores/${storeId}/products/${productId}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
  return mapBackendProduct(data.product);
}

export async function deleteBackendProduct(
  storeId: string | number,
  productId: string | number,
): Promise<void> {
  await apiRequest<{ successMsg: string }>(`/api/stores/${storeId}/products/${productId}`, {
    method: 'DELETE',
  });
}
