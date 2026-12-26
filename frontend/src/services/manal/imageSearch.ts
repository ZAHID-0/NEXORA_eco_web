import type { Product } from '../../types/zahid';

export interface ImageSearchAiAnalysis {
  query_text: string;
  description: string;
  category: string | null;
  keywords: string[];
  colors: string[];
  provider: string;
  model: string;
}

export interface MatchedProduct extends Product {
  match_score?: number;
  matched_on?: string[];
}

export interface ImageSearchResponse {
  successMsg: string;
  image_url: string | null;
  ai_analysis: ImageSearchAiAnalysis;
  results_count: number;
  products: MatchedProduct[];
}

export interface ImageSearchRequestInput {
  file?: File | null;
  imageUrl?: string;
  queryText?: string;
  catalog?: Product[];
}

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000').replace(/\/+$/, '');

function readAuthToken(): string | null {
  try {
    return localStorage.getItem('token') ?? localStorage.getItem('auth_token');
  } catch {
    return null;
  }
}

export async function searchProductsByImage({
  file,
  imageUrl,
  queryText,
  catalog,
}: ImageSearchRequestInput): Promise<ImageSearchResponse> {
  const formData = new FormData();

  if (file) {
    formData.append('image', file);
  } else if (imageUrl?.trim()) {
    formData.append('image_url', imageUrl.trim());
  } else {
    throw new Error('Please upload an image or paste an image URL.');
  }

  if (queryText?.trim()) {
    formData.append('query_text', queryText.trim());
  }

  if (catalog && catalog.length > 0) {
    const compactCatalog = catalog.map((product) => ({
      id: product.id,
      storeId: product.storeId,
      name: product.name,
      category: product.category,
      price: product.price,
      oldPrice: product.oldPrice,
      colors: product.colors,
      stock: product.stock,
      image: product.image,
      description: product.description,
      label: product.label ?? null,
      status: product.status,
      createdAt: product.createdAt,
      rating: product.rating,
      ratingCount: product.ratingCount,
    }));
    formData.append('catalog', JSON.stringify(compactCatalog));
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  const token = readAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/image-search`, {
      method: 'POST',
      headers,
      body: formData,
    });
  } catch {
    throw new Error(
      `Cannot reach the backend API at ${API_BASE_URL}. Make sure Laravel is running (php artisan serve).`,
    );
  }

  const payload = (await response.json().catch(() => ({}))) as Partial<ImageSearchResponse> & {
    errorMsg?: string;
    message?: string;
  };

  if (!response.ok) {
    throw new Error(
      payload.errorMsg ?? payload.message ?? `Image search failed (HTTP ${response.status}).`,
    );
  }

  if (!payload.ai_analysis) {
    throw new Error('The API did not return AI analysis data.');
  }

  return {
    successMsg: payload.successMsg ?? 'AI image search completed.',
    image_url: payload.image_url ?? null,
    ai_analysis: payload.ai_analysis,
    results_count: payload.results_count ?? payload.products?.length ?? 0,
    products: payload.products ?? [],
  };
}
