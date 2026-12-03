import type { ReactNode } from 'react';

export interface Address {
  id: string;
  label: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  role: 'shopper' | 'seller';
  name: string;
  email: string;
  phone: string;
  avatar?: string | null;
  addresses: Address[];
}

export interface OrderItem {
  productId: string;
  name: string;
  qty: number;
  price: number;
  image?: string;
  variant?: string;
}

export interface Order {
  id: string;
  userId: string | null;
  storeId: string;
  storeName?: string;
  date: string;
  status: 'in_transit' | 'delivered' | 'cancelled' | 'processing';
  statusLabel?: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  deliveryDateText?: string;
  deliveryAddress?: string;
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  storeId: string;
  storeName: string;
  storeBadge?: string;
  price: number;
  oldPrice?: number | null;
  quantity: number;
  image: string;
  variant?: string;
  shippingNote?: string;
}

export interface StoreCartGroup {
  storeId: string;
  storeName: string;
  storeBadge: string;
  items: CartItem[];
  subtotal: number;
}

export interface BagGroupProps {
  group: StoreCartGroup;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onSaveForLater: (id: string) => void;
}

export interface BagItemProps {
  item: CartItem;
  onUpdateQuantity: (delta: number) => void;
  onRemove: () => void;
  onSaveForLater: () => void;
}

export interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  user?: User | null;
  itemsSubtotal: number;
  shippingFee: number;
  estimatedTotal: number;
}

export interface AddressModalProps {
  isOpen: boolean;
  addressToEdit?: Address | null;
  onClose: () => void;
  onSave: (data: Omit<Address, 'id'>, id?: string) => Promise<void>;
}

export interface HeaderProps {
  showTabs?: boolean;
  user?: User | null;
  cartCount?: number;
  onLogout?: () => void;
}

export interface AccountSidebarProps {
  activePage: 'orders' | 'profile';
  activeOrdersCount: number;
}

export interface NavTabsProps {
  activeTab?: string;
}

export interface PreviewHeaderProps {
  userName: string;
  cartCount?: number;
}

export type OrderFilterStatus = 'all' | 'in_transit' | 'delivered' | 'cancelled';

export interface OrderTabsProps {
  currentTab: OrderFilterStatus;
  onTabChange: (tab: OrderFilterStatus) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export interface OrderRowProps {
  order: Order;
}

export interface RoleChoiceProps {
  selectedRole: 'shopper' | 'seller';
  onChange: (role: 'shopper' | 'seller') => void;
}

export interface OrderSummaryProps {
  onCheckout: () => void;
  itemsSubtotal: number;
  isFreeShipping: boolean;
  shippingFee: number;
  estimatedTotal: number;
  amountUntilFreeShipping: number;
  hasItems: boolean;
}

export interface AuthLayoutProps {
  children?: ReactNode;
}
