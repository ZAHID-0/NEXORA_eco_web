import ordersUrl from './orders.json?url&no-inline';
import type { SellerOrder } from '../../types/oussama';
import { fetchJson } from '../fetchJson';

export function fetchOrders(): Promise<SellerOrder[]> {
  return fetchJson<SellerOrder[]>(ordersUrl);
}
