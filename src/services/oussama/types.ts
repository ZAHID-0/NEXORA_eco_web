// Shared TypeScript types for Oussama's Seller Space

export type Product = {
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
  status: 'active' | 'draft';
  createdAt: string;
};

export type StoreSettings = {
  id: string;
  name: string;
  category: string;
  categories?: string[];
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
  font?: 'sans' | 'serif' | 'mono';
  corners?: 'sharp' | 'rounded' | 'pill';
  landingLayout?: 'hero' | 'split' | 'minimal';
  sections?: {
    featuredProducts: boolean;
    visitsBadge: boolean;
    aboutSection: boolean;
    shippingTab: boolean;
    reviews: boolean;
  };
  email?: string;
  phone?: string;
  website?: string;
  pickupNote?: string;
  published?: boolean;
};

export type OrderItem = {
  productId: string;
  name: string;
  qty: number;
  price: number;
};

export type Order = {
  id: string;
  userId: string | null;
  customerId: string | null;
  storeId: string;
  date: string;
  status: 'delivered' | 'in_transit' | 'processing' | 'cancelled';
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

export type StatsData = {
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

export type StatsRange = '7d' | '30d' | '90d' | '12m';
