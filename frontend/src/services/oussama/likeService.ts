import { apiRequest } from '../zahid/api';

export async function setBackendProductLike(productId: string, liked: boolean): Promise<boolean> {
  const data = await apiRequest<{ liked: boolean }>(`/api/products/${productId}/like`, {
    method: liked ? 'POST' : 'DELETE',
  });
  return data.liked;
}
