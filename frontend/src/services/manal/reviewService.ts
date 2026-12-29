import { apiRequest } from '../zahid/api';

export interface BackendReview {
  Id_reviews: number;
  rating: number;
  comment: string | null;
  Id_products: number;
  Id_USER: number;
  created_at?: string;
}

export function fetchBackendReviews(productId: string | number): Promise<BackendReview[]> {
  return apiRequest<{ listOfReviews?: BackendReview[] }>(`/api/products/${productId}/reviews`)
    .then((data) => data.listOfReviews ?? []);
}

export function createBackendReview(
  productId: string | number,
  payload: { rating: number; comment?: string },
): Promise<{ review: BackendReview }> {
  return apiRequest<{ review: BackendReview }>(`/api/products/${productId}/reviews`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateBackendReview(
  reviewId: number,
  payload: { rating: number; comment?: string },
): Promise<{ review: BackendReview }> {
  return apiRequest<{ review: BackendReview }>(`/api/reviews/${reviewId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteBackendReview(reviewId: number): Promise<void> {
  return apiRequest<void>(`/api/reviews/${reviewId}`, {
    method: 'DELETE',
  });
}
