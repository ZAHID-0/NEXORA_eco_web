import type { ReactNode } from 'react';
import { DemoDataContext, type DemoData } from './DemoDataContext';

interface DemoDataProviderProps {
  children: ReactNode;
}

export function DemoDataProvider({ children }: DemoDataProviderProps) {
  const emptyData: DemoData = {
    users: [],
    products: [],
    stores: [],
    orders: [],
    customers: [],
    stats: {
      storeId: '',
      kpis: {
        revenue: { value: 0, change: 0 },
        orders: { value: 0, change: 0 },
        visitors: { value: 0, change: 0 },
        conversion: { value: 0, change: 0 },
      },
      revenueLast30Days: [],
      revenueLast12Months: [],
      trafficSources: [],
      funnel: [],
      topCities: [],
    },
  };

  return (
    <DemoDataContext.Provider value={emptyData}>
      {children}
    </DemoDataContext.Provider>
  );
}
