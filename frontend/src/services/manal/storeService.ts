import type { BackendStore, CreateStorePayload, Store } from '../../types/zahid';
import { apiRequest } from './api';
import storeBannerDefault from '../../assets/backgrounds/store-banner-default.webp';
import storeLogoPlaceholder from '../../assets/placeholders/store-logo.svg';

export function mapBackendStoreToStore(raw: BackendStore): Store {
  const shippingParts = [raw.shipping_policy, raw.return_policy].filter(Boolean);
  return {
    id: String(raw.Id_stores),
    name: raw.name,
    category: raw.category?.name ?? '',
    categoryId: raw.Id_categories == null ? '' : String(raw.Id_categories),
    city: raw.city,
    description: raw.description ?? '',
    logo: raw.logo_url || storeLogoPlaceholder,
    banner: raw.banner_url || storeBannerDefault,
    visits: raw.visit_count ?? 0,
    followers: raw.shoppers_who_follow_count ?? 0,
    createdAt: raw.created_at ? raw.created_at.slice(0, 10) : undefined,
    shipping: shippingParts.length > 0 ? shippingParts.join(' · ') : undefined,
  };
}

export async function fetchBackendStores(): Promise<Store[]> {
  const data = await apiRequest<{ listOfStores?: BackendStore[] }>('/api/stores');
  return (data.listOfStores ?? []).map(mapBackendStoreToStore);
}

export async function fetchBackendStore(id: string | number): Promise<Store> {
  const data = await apiRequest<{ selectedStore: BackendStore }>(`/api/stores/${id}`);
  return mapBackendStoreToStore(data.selectedStore);
}

export async function createBackendStore(payload: CreateStorePayload): Promise<Store> {
  const data = await apiRequest<{ store: BackendStore }>('/api/stores', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return mapBackendStoreToStore(data.store);
}

export async function fetchRawBackendStores(): Promise<(BackendStore & { seller?: { id: number; user_id: number } | null })[]> {
  const data = await apiRequest<{
    listOfStores?: (BackendStore & { seller?: { id: number; user_id: number } | null })[];
  }>('/api/my/stores');
  return data.listOfStores ?? [];
}

export async function updateBackendStore(
  id: string | number,
  payload: CreateStorePayload,
): Promise<Store> {
  const data = await apiRequest<{ store: BackendStore }>(`/api/stores/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return mapBackendStoreToStore(data.store);
}

export async function deleteBackendStore(id: string | number): Promise<void> {
  await apiRequest<{ successMsg: string }>(`/api/stores/${id}`, {
    method: 'DELETE',
  });
}

export function slugifyStoreName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
