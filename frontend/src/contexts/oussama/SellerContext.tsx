import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  SellerContextValue,
  SellerOrder,
  SellerPage,
  SellerProduct,
  SellerProviderProps,
  SellerStats,
  SellerStore,
} from '../../types/oussama';

const stores = storesData as SellerStore[];
const products = productsData as SellerProduct[];
const orders = ordersData as SellerOrder[];
const customers = customersData as Customer[];
const stats = statsData as SellerStats;

const storeData = stores.find((store) => store.id === 's1');
if (!storeData) {
  throw new Error('Sample seller store "s1" was not found.');
}

const defaultStore: SellerStore = {
  ...storeData,
  email: 'contact@lumenaudio.test',
  phone: '+212 600 000 002',
  freeShippingOver: 300,
  returnPolicy: '14-day return policy on unopened items.',
};

const defaultProducts = products.filter((product) => product.storeId === defaultStore.id);
const defaultOrders = orders.filter((order) => order.storeId === defaultStore.id);
const defaultCustomers = customers.filter((customer) => customer.storeId === defaultStore.id);

export function SellerProvider({ children }: SellerProviderProps) {
  const existingContext = useContext(SellerContext);
  if (existingContext) return <>{children}</>;

  return <SellerProviderState>{children}</SellerProviderState>;
}

function SellerProviderState({ children }: SellerProviderProps) {
  const navigate = useNavigate();
  const [store, setStore] = useState(defaultStore);
  const [storeVersion, setStoreVersion] = useState(0);
  const [sellerProducts, setSellerProducts] = useState(defaultProducts);
  const [sellerOrders, setSellerOrders] = useState(defaultOrders);
  const [activePage, setActivePage] = useState<SellerPage>('dashboard');
  const [editingProduct, setEditingProduct] = useState<SellerProduct | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  function showToast(message: string) {
    setToastMessage(message);
  }

  function goToPage(page: SellerPage) {
    setActivePage(page);
    navigate(SELLER_PAGE_PATHS[page]);
  }

  function addProduct(input: NewProductInput) {
    const newProduct: SellerProduct = {
      ...input,
      id: `preview-${Date.now()}`,
      storeId: store.id,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setSellerProducts((current) => [newProduct, ...current]);
    showToast(`"${newProduct.name}" added to the preview.`);
    // TODO: Call the product service when the backend is connected.
  }

  function updateProduct(id: string, input: Partial<SellerProduct>) {
    setSellerProducts((current) => current.map((product) =>
      product.id === id ? { ...product, ...input } : product,
    ));
    showToast('Product updated in the preview.');
    // TODO: Call the product service when the backend is connected.
  }

  function deleteProduct(id: string) {
    setSellerProducts((current) => current.filter((product) => product.id !== id));
    showToast('Product removed from the preview.');
    // TODO: Call the product service when the backend is connected.
  }

  function toggleProductStatus(id: string) {
    setSellerProducts((current) => current.map((product) =>
      product.id === id
        ? { ...product, status: product.status === 'active' ? 'draft' : 'active' }
        : product,
    ));
    showToast('Product visibility changed in the preview.');
    // TODO: Call the product service when the backend is connected.
  }

  function updateOrderStatus(orderId: string, status: OrderStatus) {
    setSellerOrders((current) => current.map((order) =>
      order.id === orderId ? { ...order, status } : order,
    ));
    showToast(`Order status changed to ${status.replace('_', ' ')} in the preview.`);
    // TODO: Call the order service when the backend is connected.
  }

  function updateStore(updated: Partial<SellerStore>) {
    setStore((current) => ({ ...current, ...updated }));
    setStoreVersion((version) => version + 1);
    showToast('Store settings updated in the preview.');
    // TODO: Call the store service when the backend is connected.
  }

  function resetDemoData() {
    setStore(defaultStore);
    setStoreVersion((version) => version + 1);
    setSellerProducts(defaultProducts);
    setSellerOrders(defaultOrders);
    setEditingProduct(null);
    showToast('Sample seller data restored for this session.');
  }

  const value: SellerContextValue = {
    store,
    storeVersion,
    products: sellerProducts,
    orders: sellerOrders,
    customers: defaultCustomers,
    stats,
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
