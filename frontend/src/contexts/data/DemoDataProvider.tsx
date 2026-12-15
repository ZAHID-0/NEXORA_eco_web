import { useEffect, useState, type ReactNode } from 'react';
import { fetchUsers } from '../../data/manal/users';
import { fetchCustomers } from '../../data/oussama/customers';
import { fetchOrders } from '../../data/oussama/orders';
import { fetchStats } from '../../data/oussama/stats';
import { fetchProducts } from '../../data/zahid/products';
import { fetchProductRatings } from '../../data/zahid/productRatings';
import { fetchStores } from '../../data/zahid/stores';
import { DemoDataContext, type DemoData } from './DemoDataContext';

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; error: Error }
  | { status: 'loaded'; data: DemoData };

interface DemoDataProviderProps {
  children: ReactNode;
}

export function DemoDataProvider({ children }: DemoDataProviderProps) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    let active = true;

    async function loadData() {
      setState({ status: 'loading' });
      try {
        const [users, products, productRatings, stores, orders, customers, stats] = await Promise.all([
          fetchUsers(),
          fetchProducts(),
          fetchProductRatings(),
          fetchStores(),
          fetchOrders(),
          fetchCustomers(),
          fetchStats(),
        ]);
        if (active) {
          const ratingsByProductId = new Map(
            productRatings.map((summary) => [summary.productId, summary]),
          );
          setState({
            status: 'loaded',
            data: {
              users,
              products: products.map((product) => {
                const summary = ratingsByProductId.get(product.id);
                return summary
                  ? { ...product, rating: summary.rating, ratingCount: summary.ratingCount }
                  : product;
              }),
              stores,
              orders,
              customers,
              stats,
            },
          });
        }
      } catch (error) {
        if (active) {
          setState({
            status: 'error',
            error: error instanceof Error ? error : new Error(String(error)),
          });
        }
      }
    }

    void loadData();
    return () => {
      active = false;
    };
  }, [attempt]);

  if (state.status === 'loading') {
    return <p className="p-8 text-center text-sm text-gray-600">Loading marketplace data...</p>;
  }

  if (state.status === 'error') {
    return (
      <main className="mx-auto max-w-xl p-8 text-center">
        <h1 className="text-lg font-bold text-gray-900">Could not load marketplace data</h1>
        <p role="alert" className="mt-2 text-sm text-gray-600">{state.error.message}</p>
        <button
          type="button"
          onClick={() => setAttempt((current) => current + 1)}
          className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          Try again
        </button>
      </main>
    );
  }

  return (
    <DemoDataContext.Provider value={state.data}>
      {children}
    </DemoDataContext.Provider>
  );
}
