import { createContext, useContext } from 'react';

export type SellerPage =
  | 'dashboard'
  | 'products'
  | 'add-product'
  | 'statistics'
  | 'customers'
  | 'settings';

export type ProductStatus = 'active' | 'draft';

export type SellerProduct = {
  id: string;
  storeId: string;
  name: string;
  category: string;
  price: number;
  oldPrice: number | null;
  colors: string[];
  stock: number;
  image: string;
  description: string;
  label: string | null;
  status: ProductStatus;
  createdAt: string;
};

export type SellerStore = {
  id: string;
  name: string;
  category: string;
  city: string;
  description: string;
  logo: string;
  banner: string;
  color: string;
  visits: number;
  followers: number;
  ownerId: string;
  createdAt: string;
  shipping: string;
  email?: string;
  phone?: string;
  freeShippingOver?: number;
  returnPolicy?: string;
};

export type OrderStatus = 'processing' | 'in_transit' | 'delivered' | 'cancelled';

export type OrderItem = {
  productId: string;
  name: string;
  qty: number;
  price: number;
};

export type SellerOrder = {
  id: string;
  userId: string | null;
  customerId: string | null;
  storeId: string;
  date: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
};

export type Customer = {
  id: string;
  storeId: string;
  name: string;
  email: string;
  city: string;
  type: 'customer' | 'follower';
  orders: number;
  totalSpent: number;
  lastOrder: string | null;
  joinedAt: string;
};

export type SellerStats = {
  storeId: string;
  kpis: {
    revenue: { value: number; change: number };
    orders: { value: number; change: number };
    visitors: { value: number; change: number };
    conversion: { value: number; change: number };
  };
  revenueLast30Days: number[];
  revenueLast12Months: { month: string; value: number }[];
  trafficSources: { source: string; percent: number }[];
  funnel: { step: string; value: number }[];
  topCities: { city: string; percent: number }[];
};

export type NewProductInput = Omit<SellerProduct, 'id' | 'storeId' | 'createdAt'>;

export type SellerContextValue = {
  store: SellerStore;
  storeVersion: number;
  products: SellerProduct[];
  orders: SellerOrder[];
  customers: Customer[];
  stats: SellerStats;
  activePage: SellerPage;
  setActivePage: (page: SellerPage) => void;
  goToPage: (page: SellerPage) => void;
  registerRouterNavigate: (fn: ((path: string) => void) | null) => void;
  editingProduct: SellerProduct | null;
  setEditingProduct: (product: SellerProduct | null) => void;
  toastMessage: string | null;
  showToast: (message: string) => void;
  addProduct: (input: NewProductInput) => void;
  updateProduct: (id: string, input: Partial<SellerProduct>) => void;
  deleteProduct: (id: string) => void;
  toggleProductStatus: (id: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateStore: (updated: Partial<SellerStore>) => void;
  resetDemoData: () => void;
};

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
  const ctx = useContext(SellerContext);
  if (!ctx) {
    throw new Error('useSeller must be used inside SellerProvider');
  }
  return ctx;
}
