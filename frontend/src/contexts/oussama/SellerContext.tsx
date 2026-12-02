import { useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import storesData from '../../data/zahid/stores.json';
import productsData from '../../data/zahid/products.json';
import ordersData from '../../data/oussama/orders.json';
import customersData from '../../data/oussama/costumors.json';
import statsData from '../../data/oussama/stats.json';
import { SELLER_PAGE_PATHS, SellerContext } from './sellerStore';
import type {
  Customer,
  NewProductInput,
  OrderStatus,
  SellerOrder,
  SellerPage,
  SellerProduct,
  SellerStats,
  SellerStore,
} from './sellerStore';

const STORAGE_KEYS = {
  store: 'nexora_oussama_store',
  products: 'nexora_oussama_products',
  orders: 'nexora_oussama_orders',
};

const defaultStoreBase =
  (storesData as SellerStore[]).find((s) => s.id === 's1') ??
  (storesData as SellerStore[])[0];

const defaultStore: SellerStore = {
  ...defaultStoreBase,
  email: 'contact@lumenaudio.test',
  phone: '+212 600 000 002',
  freeShippingOver: 300,
  returnPolicy: '14-day return policy on unopened items.',
};

const defaultProducts: SellerProduct[] = (productsData as SellerProduct[]).filter(
  (p) => p.storeId === defaultStore.id
);

const defaultOrders: SellerOrder[] = (ordersData as SellerOrder[]).filter(
  (o) => o.storeId === defaultStore.id
);

const defaultCustomers: Customer[] = (customersData as Customer[]).filter(
  (c) => c.storeId === defaultStore.id
);

const defaultStats: SellerStats = statsData as SellerStats;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getInitialPageFromUrl(): SellerPage {
  if (typeof window === 'undefined') return 'dashboard';
  const path = window.location.pathname.toLowerCase();
  if (path.includes('add-product')) return 'add-product';
  if (path.includes('products')) return 'products';
  if (path.includes('statistics')) return 'statistics';
  if (path.includes('customers')) return 'customers';
  if (path.includes('settings')) return 'settings';
  return 'dashboard';
}

export function SellerProvider({ children }: { children: ReactNode }) {
  const existingContext = useContext(SellerContext);
  if (existingContext) {
    return <>{children}</>;
  }

  return <SellerProviderInner>{children}</SellerProviderInner>;
}

function SellerProviderInner({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<SellerStore>(() =>
    readStorage<SellerStore>(STORAGE_KEYS.store, defaultStore)
  );
  const [storeVersion, setStoreVersion] = useState<number>(0);
  const [products, setProducts] = useState<SellerProduct[]>(() =>
    readStorage<SellerProduct[]>(STORAGE_KEYS.products, defaultProducts)
  );
  const [orders, setOrders] = useState<SellerOrder[]>(() =>
    readStorage<SellerOrder[]>(STORAGE_KEYS.orders, defaultOrders)
  );
  const [customers] = useState<Customer[]>(defaultCustomers);
  const [stats] = useState<SellerStats>(defaultStats);
  const [activePage, setActivePage] = useState<SellerPage>(getInitialPageFromUrl);
  const [editingProduct, setEditingProduct] = useState<SellerProduct | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const routerNavigateRef = useRef<((path: string) => void) | null>(null);

  const registerRouterNavigate = (fn: ((path: string) => void) | null) => {
    routerNavigateRef.current = fn;
  };

  const goToPage = (page: SellerPage) => {
    setActivePage(page);
    if (routerNavigateRef.current) {
      routerNavigateRef.current(SELLER_PAGE_PATHS[page]);
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.store, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors
    }
  }, [store]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    } catch {
      // Ignore storage quota errors
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (message: string) => {
    setToastMessage(message);
  };

  const addProduct = (input: NewProductInput) => {
    const newProduct: SellerProduct = {
      ...input,
      id: `p-${Date.now()}`,
      storeId: store.id,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setProducts((prev) => [newProduct, ...prev]);
    showToast(`"${newProduct.name}" added to your store.`);
  };

  const updateProduct = (id: string, input: Partial<SellerProduct>) => {
    setProducts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...input } : item))
    );
    showToast('Product updated.');
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== id));
    showToast('Product removed.');
  };

  const toggleProductStatus = (id: string) => {
    setProducts((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === 'active' ? 'draft' : 'active' }
          : item
      )
    );
    showToast('Product visibility updated.');
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
    showToast(`Order ${orderId} marked as ${status.replace('_', ' ')}.`);
  };

  const updateStore = (updated: Partial<SellerStore>) => {
    setStore((prev) => ({ ...prev, ...updated }));
    setStoreVersion((v) => v + 1);
    showToast('Store settings saved.');
  };

  const resetDemoData = () => {
    setStore(defaultStore);
    setStoreVersion((v) => v + 1);
    setProducts(defaultProducts);
    setOrders(defaultOrders);
    setEditingProduct(null);
    try {
      localStorage.removeItem(STORAGE_KEYS.store);
      localStorage.removeItem(STORAGE_KEYS.products);
      localStorage.removeItem(STORAGE_KEYS.orders);
    } catch {
      // Ignore storage errors
    }
    showToast('Demo store data restored.');
  };

  return (
    <SellerContext.Provider
      value={{
        store,
        storeVersion,
        products,
        orders,
        customers,
        stats,
        activePage,
        setActivePage,
        goToPage,
        registerRouterNavigate,
        editingProduct,
        setEditingProduct,
        toastMessage,
        showToast,
        addProduct,
        updateProduct,
        deleteProduct,
        toggleProductStatus,
        updateOrderStatus,
        updateStore,
        resetDemoData,
      }}
    >
      {children}
    </SellerContext.Provider>
  );
}
