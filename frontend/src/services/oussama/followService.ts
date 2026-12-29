import { apiRequest } from '../zahid/api';

export function fetchFollowedStoreIds(): Promise<{ followedStoreIds: string[] }> {
  return apiRequest<{ followedStoreIds: string[] }>('/api/follows');
}

export function followStore(storeId: string | number): Promise<{ following: boolean }> {
  return apiRequest<{ following: boolean }>(`/api/stores/${storeId}/follow`, {
    method: 'POST',
  });
}

export function unfollowStore(storeId: string | number): Promise<{ following: boolean }> {
  return apiRequest<{ following: boolean }>(`/api/stores/${storeId}/follow`, {
    method: 'DELETE',
  });
}
