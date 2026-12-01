import ordersJson from '../../data/oussama/orders.json';
import { CURRENT_STORE_ID } from './storeService';
import type { Order } from './types';

// Get all orders for this seller's store (Later: GET /api/seller/orders)
export function getSellerOrders(storeId: string = CURRENT_STORE_ID): Order[] {
  const orders = ordersJson as Order[];
  return orders
    .filter((o) => o.storeId === storeId)
    .sort((a, b) => b.date.localeCompare(a.date));
}
