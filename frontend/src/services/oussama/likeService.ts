import { apiRequest } from '../zahid/api';

export async function fetchLikedProductIds(): Promise<string[]> {
  const data = await apiRequest<{ likedProductIds?: string[] }>('/api/likes');
  return data.likedProductIds ?? [];
}

export async function toggleBackendProductLike(productId: string): Promise<boolean> {
  const data = await apiRequest<{ liked: boolean }>(`/api/likes/${productId}/toggle`, {
    method: 'POST',
  });
  return data.liked;
}
