import storesUrl from './stores.json?url&no-inline';
import type { SellerStore } from '../../types/oussama';
import { fetchJson } from '../fetchJson';

export function fetchStores(): Promise<SellerStore[]> {
  return fetchJson<SellerStore[]>(storesUrl);
}
