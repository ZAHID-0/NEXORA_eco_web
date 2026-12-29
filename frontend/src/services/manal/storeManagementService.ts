import { apiRequest } from './api';
import type { Customer, SellerStats } from '../../types/oussama';

export interface StoreCategory {
  Id_categories: number;
  name: string;
  slug: string;
  category_type: string;
}

export function fetchStoreCategories(storeId: string | number): Promise<{ categories: StoreCategory[] }> {
  return apiRequest<{ categories: StoreCategory[] }>(`/api/stores/${storeId}/categories`);
}

export function addStoreCategory(storeId: string | number, categoryId: number): Promise<{ successMsg: string }> {
  return apiRequest<{ successMsg: string }>(`/api/stores/${storeId}/categories/${categoryId}`, {
    method: 'POST',
  });
}

export function removeStoreCategory(storeId: string | number, categoryId: number): Promise<void> {
  return apiRequest<void>(`/api/stores/${storeId}/categories/${categoryId}`, {
    method: 'DELETE',
  });
}

export function fetchStoreAnalytics(
  storeId: string | number,
): Promise<SellerStats & { followers: number }> {
  return apiRequest<SellerStats & { followers: number }>(`/api/stores/${storeId}/analytics`);
}

export function fetchStoreCustomers(
  storeId: string | number,
): Promise<{ customers: Customer[] }> {
  return apiRequest<{ customers: Customer[] }>(`/api/stores/${storeId}/customers`);
}
