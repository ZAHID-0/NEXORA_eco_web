import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SELLER_PAGE_PATHS, SellerContext } from './sellerStore';
import { useDemoData } from '../data/DemoDataContext';
import {
  createBackendProduct,
  deleteBackendProduct,
  fetchBackendStoreProducts,
  updateBackendProduct,
} from '../../services/oussama/productService';
import {
  createBackendStore,
  fetchRawBackendStores,
  slugifyStoreName,
  updateBackendStore,
} from '../../services/manal/storeService';
import { useAuthUser } from '../../services/zahid/useAuthUser';
import type {
  NewProductInput,
  OrderStatus,
  SellerContextValue,
  SellerPage,
  SellerProduct,
  SellerProviderProps,
  SellerStats,
  SellerStore,
} from '../../types/oussama';

const EMPTY_STATS: SellerStats = {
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
};

const EMPTY_REAL_STORE: SellerStore = {
  id: '',
  name: '',
  category: 'Tech',
  city: 'Casablanca',
  description: '',
  logo: '',
  banner: '',
  color: '#2563EB',
  visits: 0,
  followers: 0,
  ownerId: '',
  createdAt: '',
  shipping: 'Ships in 2-4 days',
  email: '',
  phone: '',
  freeShippingOver: 300,
  returnPolicy: '14-day return policy on unopened items.',
};

export function SellerProvider({ children }: SellerProviderProps) {
  const existingContext = useContext(SellerContext);
  if (existingContext) return <>{children}</>;

  return <SellerProviderState>{children}</SellerProviderState>;
}

function SellerProviderState({ children }: SellerProviderProps) {
  const navigate = useNavigate();
  const { user, isDemo } = useAuthUser();
  const { stores, products, orders, customers, stats } = useDemoData();

  const storeData = stores.find((item) => item.id === 's1');
  const demoStore: SellerStore = storeData
    ? {
      ...storeData,
      email: 'contact@lumenaudio.test',
      phone: '+212 600 000 002',
      freeShippingOver: 300,
      returnPolicy: '14-day return policy on unopened items.',
    }
    : EMPTY_REAL_STORE;
  const demoProducts = products.filter((item) => item.storeId === demoStore.id);
  const demoOrders = orders.filter((item) => item.storeId === demoStore.id);
  const demoCustomers = customers.filter((item) => item.storeId === demoStore.id);

  const [realStore, setRealStore] = useState<SellerStore>(EMPTY_REAL_STORE);
  const [realProducts, setRealProducts] = useState<SellerProduct[]>([]);
  const [demoStoreState, setDemoStoreState] = useState<SellerStore>(demoStore);
  const [demoProductsState, setDemoProductsState] = useState<SellerProduct[]>(demoProducts);
  const [demoOrdersState, setDemoOrdersState] = useState(demoOrders);

  const [storeVersion, setStoreVersion] = useState(0);
  const [activePage, setActivePage] = useState<SellerPage>('dashboard');
  const [editingProduct, setEditingProduct] = useState<SellerProduct | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (!user || isDemo || user.role !== 'seller') return;
    let active = true;

    fetchRawBackendStores()
      .then(async (list) => {
        if (!active) return;
        const mine = list.find((item) => item.seller?.user_id === user.id);
        if (!mine) {
          setRealStore(EMPTY_REAL_STORE);
          setRealProducts([]);
          setStoreVersion((v) => v + 1);
          return;
        }
        const mapped: SellerStore = {
          id: String(mine.Id_stores),
          name: mine.name,
          category: 'Tech',
          city: mine.city,
          description: mine.description ?? '',
          logo: mine.logo_url ?? '',
          banner: mine.banner_url ?? '',
          color: mine.theme_color ?? '#2563EB',
          visits: mine.visit_count ?? 0,
          followers: 0,
          ownerId: String(user.id),
          createdAt: mine.created_at ? mine.created_at.slice(0, 10) : '',
          shipping: mine.shipping_policy ?? 'Ships in 2-4 days',
          email: mine.contact_email ?? user.email,
          phone: mine.contact_phone ?? '',
          freeShippingOver: mine.free_shipping_threshold ? Number(mine.free_shipping_threshold) : 300,
          returnPolicy: mine.return_policy ?? '14-day return policy on unopened items.',
        };
        setRealStore(mapped);
        setStoreVersion((v) => v + 1);
        const storeProducts = await fetchBackendStoreProducts(mine.Id_stores);
        if (active) setRealProducts(storeProducts);
      })
      .catch(() => {
        if (active) setToastMessage('Could not load your store from the backend.');
      });

    return () => {
      active = false;
    };
  }, [user, isDemo]);

  function showToast(message: string) {
    setToastMessage(message);
  }

  function goToPage(page: SellerPage) {
    setActivePage(page);
    navigate(SELLER_PAGE_PATHS[page]);
  }

  const activeStore = isDemo ? demoStoreState : realStore;
  const activeProducts = isDemo ? demoProductsState : realProducts;

  function addProduct(input: NewProductInput) {
    if (isDemo) {
      const newProduct: SellerProduct = {
        ...input,
        id: `preview-${Date.now()}`,
        storeId: demoStoreState.id,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setDemoProductsState((current) => [newProduct, ...current]);
      showToast(`"${newProduct.name}" added to demo preview.`);
      return;
    }

    if (!realStore.id) {
      showToast('Create your store first in Store Settings.');
      return;
    }

    void createBackendProduct(realStore.id, input)
      .then((created) => {
        setRealProducts((current) => [created, ...current]);
        showToast(`"${created.name}" saved to database.`);
      })
      .catch((error) => {
        showToast(error instanceof Error ? error.message : 'Could not save product.');
      });
  }

  function updateProduct(id: string, input: Partial<SellerProduct>) {
    if (isDemo) {
      setDemoProductsState((current) => current.map((product) =>
        product.id === id ? { ...product, ...input } : product,
      ));
      showToast('Product updated in demo preview.');
      return;
    }

    if (!realStore.id) return;
    void updateBackendProduct(realStore.id, id, input)
      .then((updated) => {
        setRealProducts((current) => current.map((product) =>
          product.id === id ? updated : product,
        ));
        showToast('Product updated in database.');
      })
      .catch((error) => {
        showToast(error instanceof Error ? error.message : 'Could not update product.');
      });
  }

  function deleteProduct(id: string) {
    if (isDemo) {
      setDemoProductsState((current) => current.filter((product) => product.id !== id));
      showToast('Product removed from demo preview.');
      return;
    }

    if (!realStore.id) return;
    void deleteBackendProduct(realStore.id, id)
      .then(() => {
        setRealProducts((current) => current.filter((product) => product.id !== id));
        showToast('Product deleted from database.');
      })
      .catch((error) => {
        showToast(error instanceof Error ? error.message : 'Could not delete product.');
      });
  }

  function toggleProductStatus(id: string) {
    const target = activeProducts.find((item) => item.id === id);
    if (!target) return;
    const nextStatus = target.status === 'active' ? 'draft' : 'active';
    updateProduct(id, { status: nextStatus });
  }

  function updateOrderStatus(orderId: string, status: OrderStatus) {
    if (!isDemo) {
      showToast('Order status updates are not linked yet.');
      return;
    }
    setDemoOrdersState((current) => current.map((order) =>
      order.id === orderId ? { ...order, status } : order,
    ));
    showToast(`Order status changed to ${status.replace('_', ' ')} in demo preview.`);
  }

  function updateStore(updated: Partial<SellerStore>) {
    if (isDemo) {
      setDemoStoreState((current) => ({ ...current, ...updated }));
      setStoreVersion((v) => v + 1);
      showToast('Store settings updated in demo preview.');
      return;
    }

    const next = { ...realStore, ...updated };
    const payload = {
      name: next.name.trim(),
      slug: slugifyStoreName(next.name) || `store-${Date.now()}`,
      city: next.city.trim(),
      description: next.description || undefined,
      logo_url: next.logo || undefined,
      banner_url: next.banner || undefined,
      theme_color: next.color || undefined,
      shipping_policy: next.shipping || undefined,
      return_policy: next.returnPolicy || undefined,
      contact_email: next.email || undefined,
      contact_phone: next.phone || undefined,
      free_shipping_threshold: next.freeShippingOver,
    };

    const request = realStore.id
      ? updateBackendStore(realStore.id, payload)
      : createBackendStore(payload);

    void request
      .then((saved) => {
        setRealStore({ ...next, id: saved.id, visits: saved.visits });
        setStoreVersion((v) => v + 1);
        showToast(realStore.id ? 'Store updated in database.' : 'Store created in database.');
      })
      .catch((error) => {
        showToast(error instanceof Error ? error.message : 'Could not save store.');
      });
  }

  function resetDemoData() {
    if (!isDemo) return;
    setDemoStoreState(demoStore);
    setStoreVersion((v) => v + 1);
    setDemoProductsState(demoProducts);
    setDemoOrdersState(demoOrders);
    setEditingProduct(null);
    showToast('Sample seller data restored for this session.');
  }

  const value: SellerContextValue = {
    store: activeStore,
    storeVersion,
    products: activeProducts,
    orders: isDemo ? demoOrdersState : [],
    customers: isDemo ? demoCustomers : [],
    stats: isDemo ? stats : EMPTY_STATS,
    activePage,
    setActivePage,
    goToPage,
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
  };

  return <SellerContext.Provider value={value}>{children}</SellerContext.Provider>;
}
