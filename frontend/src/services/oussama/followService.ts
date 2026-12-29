import { apiRequest } from '../zahid/api';

export function fetchFollowedStoreIds(): Promise<{ followedStoreIds: string[] }> {
  return apiRequest<{ followedStoreIds: string[] }>('/api/follows');
}

export function followStore(storeId: string | number): Promise<{ following: boolean; followers_count: number }> {
  return apiRequest<{ following: boolean; followers_count: number }>(`/api/stores/${storeId}/follow`, {
    method: 'POST',
  });
}

export function unfollowStore(storeId: string | number): Promise<{ following: boolean; followers_count: number }> {
  return apiRequest<{ following: boolean; followers_count: number }>(`/api/stores/${storeId}/follow`, {
    method: 'DELETE',
  });
}
