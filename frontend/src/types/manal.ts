// Import the order type from Oussama's types so orders stay consistent across the app
import type { SellerOrder } from './oussama';

// Allowed account roles: either a shopper or a seller
export type UserRole = 'shopper' | 'seller';

// Shape of a saved shipping address (includes a unique id)
export interface Address {
  id: string; // Unique identifier for this address
  label: string; // Short name such as Home, Work, or Studio
  street: string; // Street name and house/apartment number
  city: string; // City name
  postalCode: string; // Postal or ZIP code
  country: string; // Country name
  isDefault: boolean; // True if this is the user's primary shipping address
}

// Shape of address form data before an id is assigned
export interface AddressInput {
  label: string; // Short label chosen by the user
  street: string; // Street line
  city: string; // City line
  postalCode: string; // Postal code
  country: string; // Country name
  isDefault: boolean; // Whether to make this the default address
}

// Shape of a user account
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

// Shape of a product item inside the shopping bag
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
}

// Allowed filter tabs on the My Orders page
export type OrderFilterStatus = 'all' | 'processing' | 'in_transit' | 'delivered' | 'cancelled';

// Result returned by login() and register()
export interface LoginResult {
  ok: boolean; // True if the action succeeded
  error?: string; // Error message shown when ok is false
  user?: User; // The signed-in user when ok is true
}

// All values and actions shared by AuthContext across the app
export interface AuthContextValue {
  users: User[]; // All available users in state
  user: User | null; // Currently signed-in user (or null if signed out)
  orders: SellerOrder[]; // All orders in state
  login: (email: string) => LoginResult; // Sign in with an email
  register: (name: string, email: string, role: UserRole) => LoginResult; // Create a new account
  logout: () => void; // Sign out the current user
  updateProfile: (name: string, email: string, phone: string) => void; // Update profile details
  addAddress: (address: AddressInput) => void; // Add a new saved address
  updateAddress: (id: string, address: AddressInput) => void; // Edit an existing address
  deleteAddress: (id: string) => void; // Remove a saved address
  setDefaultAddress: (id: string) => void; // Mark one address as default
  placeOrder: (items: CartItem[], shippingFee: number) => void; // Create new orders from the bag
}
