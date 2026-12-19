import { createContext, useContext } from 'react';
import type { User } from '../../types/manal';
import type { Customer, SellerOrder, SellerProduct, SellerStats, SellerStore } from '../../types/oussama';

export interface DemoData {
  users: User[];
  products: SellerProduct[];
  stores: SellerStore[];
  orders: SellerOrder[];
  customers: Customer[];
  stats: SellerStats;
}

export const DemoDataContext = createContext<DemoData | null>(null);

export function useDemoData(): DemoData {
  const data = useContext(DemoDataContext);
  if (!data) {
    throw new Error('useDemoData must be used inside DemoDataProvider');
  }
  return data;
}
