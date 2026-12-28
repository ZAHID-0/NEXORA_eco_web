import type { ReactNode } from 'react';

export interface Product {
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
  label?: string | null;
  createdAt?: string;
  status?: string;
  rating?: number;
  ratingCount?: number;
}

export interface ProductRatingSummary {
  productId: string;
  rating: number;
  ratingCount: number;
}

export interface ProductRatingDisplay {
  rating: number;
  ratingCount: number;
  userRating: number | null;
}

export interface Store {
  id: string;
  name: string;
  category: string;
  city: string;
  description: string;
  logo: string;
  banner: string;
  visits: number;
  followers: number;
  createdAt?: string;
  shipping?: string;
}

export type ProductSortOption = 'recommended' | 'price-asc' | 'price-desc' | 'newest';
export type StoreSortOption = 'visits' | 'followers' | 'name';
export type StoreTab = 'Products' | 'About' | 'Shipping';

export interface ProductCardProps {
  product: Product;
}

export interface StoreCardProps {
  store: Store;
  rank?: number;
}

export interface StoreLayoutProps {
  store: Store;
}

export interface CategoryPillsProps {
  categories: string[];
  selectedCategory: string;
  onSelect: (category: string) => void;
}

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export interface ProductGridProps {
  products: Product[];
  columns?: 3 | 4;
}

export interface StoreGridProps {
  stores: Store[];
  ranked?: boolean;
}

export interface MarketplacePageProps {
  children: ReactNode;
}

export interface CartLine {
  productId: string;
  quantity: number;
  variant?: string;
}

export interface MarketplaceContextValue {
  favoriteProductIds: string[];
  followedStoreIds: string[];
  cartItems: CartLine[];
  savedItems: CartLine[];
  ratingsByProductId: Record<string, number>;
  ratingError: string | null;
  toggleFavorite: (productId: string) => void;
  toggleFollow: (storeId: string) => void;
  addToCart: (productId: string, quantity?: number, variant?: string) => void;
  updateCartQuantity: (productId: string, quantity: number, variant?: string) => void;
  removeFromCart: (productId: string, variant?: string) => void;
  saveForLater: (productId: string, variant?: string) => void;
  moveToCart: (productId: string, variant?: string) => void;
  removeSavedItem: (productId: string, variant?: string) => void;
  rateProduct: (productId: string, rating: number) => boolean;
  getProductRating: (
    productId: string,
    baseRating: number,
    baseRatingCount: number,
  ) => ProductRatingDisplay;
}

export interface MarketplaceProviderProps {
  children: ReactNode;
}

export type AssistantSuggestionType = 'product' | 'store' | 'both' | 'none';

export interface AssistantProductSuggestion {
  id: string;
  name: string;
  price: number;
  oldPrice?: number | null;
  image?: string;
  stock?: number;
  storeName?: string;
  reason: string;
}

export interface AssistantStoreSuggestion {
  id: string;
  name: string;
  category?: string;
  city?: string;
  logo?: string;
  reason: string;
}

export interface AssistantResponse {
  reply: string;
  suggestionType: AssistantSuggestionType;
  products: AssistantProductSuggestion[];
  stores: AssistantStoreSuggestion[];
  engine?: string;
}

export interface AssistantChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  products?: AssistantProductSuggestion[];
  stores?: AssistantStoreSuggestion[];
}

export interface ZahidUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  avatar_url?: string | null;
  role?: 'shopper' | 'seller';
}

export interface BackendStore {
  Id_stores: number;
  name: string;
  slug: string;
  city: string;
  description?: string | null;
  logo_url?: string | null;
  banner_url?: string | null;
  theme_color?: string | null;
  shipping_policy?: string | null;
  return_policy?: string | null;
  contact_email?: string | null;
  contact_phone?: string | null;
  free_shipping_threshold?: number | string | null;
  visit_count?: number;
  created_at?: string;
}

export interface CreateStorePayload {
  name: string;
  slug: string;
  city: string;
  description?: string;
  logo_url?: string;
  banner_url?: string;
  theme_color?: string;
  shipping_policy?: string;
  return_policy?: string;
  contact_email?: string;
  contact_phone?: string;
  free_shipping_threshold?: number;
}

export interface BackendOrder {
  id: number;
  user_id: number;
  subtotal: number | string;
  shipping_fee: number | string;
  total: number | string;
  country?: string | null;
  status: string;
  tracking_number?: string | null;
  created_at?: string;
  store_id?: number;
  store?: {
    Id_stores: number;
    name: string;
  } | null;
  order_items?: Array<{
    product_id: number;
    product_variant_id: number;
    quantity: number;
    unit_price: number | string;
    total: number | string;
  }>;
}

export interface ZahidAuthResponse {
  user: ZahidUser;
  token: string;
}

export interface ZahidConversation {
  id: number;
  user_id: number;
  title: string | null;
}

export interface ZahidApiMessage {
  id: number;
  conversation_id: number;
  role: 'user' | 'assistant';
  content: string;
  created_at?: string;
}
