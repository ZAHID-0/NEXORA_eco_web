import { createContext, useContext } from 'react';
import type { SellerContextValue, SellerPage } from '../../types/oussama';

export const SELLER_PAGE_PATHS: Record<SellerPage, string> = {
  dashboard: '/seller',
  products: '/seller/products',
  'add-product': '/seller/add-product',
  statistics: '/seller/statistics',
  customers: '/seller/customers',
  settings: '/seller/settings',
};

export const SellerContext = createContext<SellerContextValue | null>(null);

export function useSeller() {
  const context = useContext(SellerContext);
  if (!context) {
    throw new Error('useSeller must be used inside SellerProvider');
  }
  return context;
}
