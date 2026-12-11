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
