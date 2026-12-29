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
import { fetchBackendOrders, updateBackendOrderStatus } from '../../services/zahid/orderService';
import { fetchStoreAnalytics, fetchStoreCustomers } from '../../services/manal/storeManagementService';
import type {
  Customer,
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
  category: '',
  categoryId: '',
  city: '',
  description: '',
  logo: '',
  banner: '',
  color: '#2563EB',
  visits: 0,
  ownerId: '',
  createdAt: '',
  shipping: '',
  email: '',
  phone: '',
  returnPolicy: '',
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
  const [realOrders, setRealOrders] = useState<SellerContextValue['orders']>([]);
  const [realCustomers, setRealCustomers] = useState<Customer[]>([]);
  const [realStats, setRealStats] = useState<SellerStats>(EMPTY_STATS);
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
        const mine = list.find((item) => item.seller?.user_id === user.id) ?? list[0];
        if (!mine) {
          setRealStore(EMPTY_REAL_STORE);
          setRealProducts([]);
          setRealOrders([]);
          setRealCustomers([]);
          setRealStats(EMPTY_STATS);
          setStoreVersion((v) => v + 1);
          return;
        }
        const mapped: SellerStore = {
          id: String(mine.Id_stores),
          name: mine.name,
          category: mine.category?.name ?? '',
          categoryId: mine.Id_categories == null ? '' : String(mine.Id_categories),
          city: mine.city,
          description: mine.description ?? '',
          logo: mine.logo_url ?? '',
          banner: mine.banner_url ?? '',
          color: mine.theme_color ?? '#2563EB',
          visits: mine.visit_count ?? 0,
          followers: 0,
          ownerId: String(user.id),
          createdAt: mine.created_at ? mine.created_at.slice(0, 10) : '',
          shipping: mine.shipping_policy ?? '',
          email: mine.contact_email ?? '',
          phone: mine.contact_phone ?? '',
          freeShippingOver: mine.free_shipping_threshold == null ? undefined : Number(mine.free_shipping_threshold),
          returnPolicy: mine.return_policy ?? '',
        };
        setRealStore(mapped);
        setStoreVersion((v) => v + 1);
        const [productsResult, ordersResult, analyticsResult, customersResult] = await Promise.allSettled([
          fetchBackendStoreProducts(mine.Id_stores, true),
          fetchBackendOrders(),
          fetchStoreAnalytics(mine.Id_stores),
          fetchStoreCustomers(mine.Id_stores),
        ]);
        if (!active) return;

        if (productsResult.status === 'fulfilled') {
          setRealProducts(productsResult.value);
        } else {
          showToast(productsResult.reason instanceof Error
            ? productsResult.reason.message
            : 'Could not load your store products.');
        }

        if (ordersResult.status === 'fulfilled') {
          setRealOrders(ordersResult.value
            .filter((order) => Number(order.store_id ?? mine.Id_stores) === mine.Id_stores)
            .map((order) => ({
              id: String(order.id),
              userId: String(order.user_id),
              customerId: String(order.user_id),
              storeId: String(order.store_id ?? mine.Id_stores),
              date: order.created_at ?? new Date().toISOString(),
              status: order.status === 'shipped'
                ? 'in_transit'
                : order.status === 'completed'
                  ? 'delivered'
                  : order.status === 'cancelled'
                    ? 'cancelled'
                    : 'processing',
              items: (order.order_items ?? order.orderItems ?? []).map((item) => ({
                productId: String(item.product_id),
                name: item.variant?.product?.name
                  ?? (productsResult.status === 'fulfilled'
                    ? productsResult.value.find((product) => product.id === String(item.product_id))?.name
                    : undefined)
                  ?? `Product #${item.product_id}`,
                qty: item.quantity,
                price: Number(item.unit_price),
              })),
              subtotal: Number(order.subtotal),
              shipping: Number(order.shipping_fee),
              total: Number(order.total),
            })));
        } else {
          showToast(ordersResult.reason instanceof Error
            ? ordersResult.reason.message
            : 'Could not load your store orders.');
        }

        if (analyticsResult.status === 'fulfilled') {
          setRealStats(analyticsResult.value);
          setRealStore((current) => current.id === mapped.id
            ? { ...current, followers: analyticsResult.value.followers }
            : current);
        } else {
          showToast(analyticsResult.reason instanceof Error
            ? analyticsResult.reason.message
            : 'Could not load store analytics.');
        }

        if (customersResult.status === 'fulfilled') {
          setRealCustomers(customersResult.value.customers);
        } else {
          showToast(customersResult.reason instanceof Error
            ? customersResult.reason.message
            : 'Could not load store customers.');
        }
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

  async function addProduct(input: NewProductInput): Promise<boolean> {
    if (isDemo) {
      const newProduct: SellerProduct = {
        ...input,
        id: `preview-${Date.now()}`,
        storeId: demoStoreState.id,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setDemoProductsState((current) => [newProduct, ...current]);
      showToast(`"${newProduct.name}" added to demo preview.`);
      return true;
    }

    if (!realStore.id) {
      showToast('Create your store first in Store Settings.');
      return false;
    }

    try {
      const created = await createBackendProduct(realStore.id, input);
      setRealProducts((current) => [created, ...current]);
      showToast(`"${created.name}" saved.`);
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not save product.');
      return false;
    }
  }

  async function updateProduct(id: string, input: Partial<SellerProduct>): Promise<boolean> {
    if (isDemo) {
      setDemoProductsState((current) => current.map((product) =>
        product.id === id ? { ...product, ...input } : product,
      ));
      showToast('Product updated in demo preview.');
      return true;
    }

    if (!realStore.id) {
      showToast('Create your store first in Store Settings.');
      return false;
    }
    try {
      const updated = await updateBackendProduct(realStore.id, id, input);
      setRealProducts((current) => current.map((product) =>
        product.id === id ? updated : product,
      ));
      showToast('Product updated.');
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not update product.');
      return false;
    }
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
    if (isDemo) {
      setDemoOrdersState((current) => current.map((order) =>
        order.id === orderId ? { ...order, status } : order,
      ));
      showToast(`Order status changed to ${status.replace('_', ' ')} in demo preview.`);
      return;
    }
    const backendStatus = status === 'in_transit'
      ? 'shipped'
      : status === 'delivered'
        ? 'completed'
        : status;
    void updateBackendOrderStatus(Number(orderId), backendStatus)
      .then(() => {
        setRealOrders((current) => current.map((order) =>
          order.id === orderId ? { ...order, status } : order,
        ));
        showToast('Order status updated.');
      })
      .catch((error) => {
        showToast(error instanceof Error ? error.message : 'Could not update order status.');
      });
  }

  async function updateStore(updated: Partial<SellerStore>): Promise<boolean> {
    if (isDemo) {
      setDemoStoreState((current) => ({ ...current, ...updated }));
      setStoreVersion((v) => v + 1);
      showToast('Store settings updated in demo preview.');
      return true;
    }

    const next = { ...realStore, ...updated };
    const payload = {
      name: next.name.trim(),
      slug: slugifyStoreName(next.name) || `store-${Date.now()}`,
      city: next.city.trim(),
      category_id: Number(next.categoryId),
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

    try {
      const saved = await request;
      setRealStore({ ...next, id: saved.id, visits: saved.visits });
      setStoreVersion((v) => v + 1);
      showToast(realStore.id ? 'Store updated.' : 'Store created.');
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not save store.');
      return false;
    }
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
    orders: isDemo ? demoOrdersState : realOrders,
    customers: isDemo ? demoCustomers : realCustomers,
    stats: isDemo ? stats : realStats,
    customerDirectoryAvailable: true,
    analyticsAvailable: true,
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
