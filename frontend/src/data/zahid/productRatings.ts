import productRatingsUrl from './productRatings.json?url&no-inline';
import type { ProductRatingSummary } from '../../types/zahid';
import { fetchJson } from '../fetchJson';

export function fetchProductRatings(): Promise<ProductRatingSummary[]> {
  return fetchJson<ProductRatingSummary[]>(productRatingsUrl);
}
