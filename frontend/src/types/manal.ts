// Allowed account roles: either a shopper or a seller
export type UserRole = 'shopper' | 'seller';

// Shape of a saved shipping address displayed in the UI
export interface Address {
  id: string; // Unique identifier for this address
  label: string; // Short name such as Home, Work, or Studio
  street: string; // Street name and house/apartment number
  city: string; // City name
  postalCode: string; // Postal or ZIP code
  country: string; // Country name
  isDefault: boolean; // True if this is the user's primary shipping address
}

// Shape of a user account displayed in the UI
export interface User {
  id: string; // Unique user ID
  role: UserRole; // Shopper or seller role
  name: string; // User's full display name
  email: string; // User's email address
  phone: string; // User's phone number
  avatar?: string | null; // Optional profile image URL
  storeId?: string; // Optional store ID if the user is a seller
  addresses: Address[]; // List of saved shipping addresses
}

// Shape of a product item displayed inside the shopping bag
export interface CartItem {
  id: string; // Unique cart line key (product + variant)
  productId: string; // ID of the product
  name: string; // Product title
  storeId: string; // ID of the store selling this product
  storeName: string; // Store display name
  price: number; // Current unit price
  oldPrice?: number | null; // Optional original price before discount
  quantity: number; // Number of units in the bag
  image: string; // Product thumbnail URL
  variant?: string; // Optional selected color/size
  variantName?: string;
  variantId?: string;
  status?: string;
  stock?: number;
}

// Allowed filter tabs on the My Orders page
export type OrderFilterStatus = 'all' | 'processing' | 'in_transit' | 'delivered' | 'cancelled';
