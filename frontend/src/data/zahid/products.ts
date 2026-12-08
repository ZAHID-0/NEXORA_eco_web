import productsUrl from './products.json?url&no-inline';
import type { SellerProduct } from '../../types/oussama';
import { fetchJson } from '../fetchJson';

export function fetchProducts(): Promise<SellerProduct[]> {
  return fetchJson<SellerProduct[]>(productsUrl);
}
