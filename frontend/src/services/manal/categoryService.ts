import { apiRequest } from '../zahid/api';

export interface BackendCategory {
  Id_categories: number;
  name: string;
  category_type: string;
}

export async function fetchBackendCategories(): Promise<BackendCategory[]> {
  const data = await apiRequest<{ listOfCategories?: BackendCategory[] }>('/api/categories');
  return data.listOfCategories ?? [];
}
