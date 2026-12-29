import { apiRequest } from './api';

export interface BackendSeller {
  id: number;
  user_id: number;
  user?: {
    id: number;
    name: string;
    avatar_url?: string | null;
  } | null;
}

export async function fetchBackendSellers(): Promise<BackendSeller[]> {
  const data = await apiRequest<{ listOfSellers?: BackendSeller[] }>('/api/sellers');
  return data.listOfSellers ?? [];
}
