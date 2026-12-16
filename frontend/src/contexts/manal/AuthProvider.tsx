// Import useState and ReactNode from React
import { useState, type ReactNode } from 'react';
// Import DemoDataContext to load initial users and orders
import { useDemoData } from '../data/DemoDataContext';
// Import TypeScript types for users, addresses, and cart items
import type { Address, AddressInput, CartItem, User, UserRole } from '../../types/manal';
// Import SellerOrder type for orders placed at checkout
import type { SellerOrder } from '../../types/oussama';
// Import the AuthContext container
import { AuthContext } from './authContext';

// Provider component that holds user, auth, address, and order state for the app
export function AuthProvider({ children }: { children: ReactNode }) {
  // Read initial demo users and orders from DemoDataProvider
  const demo = useDemoData();

  // State holding all registered users
  const [users, setUsers] = useState<User[]>(demo.users);
  // State holding the ID of the currently signed-in user (defaults to first user)
  const [currentUserId, setCurrentUserId] = useState<string | null>(demo.users[0]?.id ?? null);
  // State holding all orders (initial demo orders + new orders placed in checkout)
  const [orders, setOrders] = useState<SellerOrder[]>(demo.orders);

  // Look up the active user object from the users list (or null if signed out)
  const user = users.find((u) => u.id === currentUserId) ?? null;

  // Sign in by matching an email address in the users list
  function login(email: string) {
    // Trim spaces and lowercase the email for reliable matching
    const cleanEmail = email.trim().toLowerCase();
    // Find the matching user
    const found = users.find((u) => u.email.toLowerCase() === cleanEmail);

    // Return an error if no matching user exists
    if (!found) {
      return { ok: false, error: 'No account found with this email.' };
    }

    // Save the signed-in user's ID and return success
    setCurrentUserId(found.id);
    return { ok: true, user: found };
  }

  // Create a new shopper or seller account and sign them in
  function register(name: string, email: string, role: UserRole) {
    // Normalize the email to check for duplicates
    const cleanEmail = email.trim().toLowerCase();
    // Check if an account already uses this email
    const alreadyExists = users.some((u) => u.email.toLowerCase() === cleanEmail);

    // Stop and return an error if the email is already taken
    if (alreadyExists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    // Build the new User object
    const newUser: User = {
      id: `u${Date.now()}`, // Generate a unique ID using the current timestamp
      name: name.trim(), // Clean up extra spaces in the name
      email: email.trim(), // Clean up extra spaces in the email
      role, // Set role to shopper or seller
      phone: '', // Start with an empty phone number
      avatar: null, // No avatar uploaded yet
      addresses: [], // Start with no saved addresses
    };

    // Add the new user to the list and sign them in
    setUsers([...users, newUser]);
    setCurrentUserId(newUser.id);
    return { ok: true, user: newUser };
  }

  // Sign out by clearing the active user ID
  function logout() {
    setCurrentUserId(null);
  }

  // Update the current user's name, email, and phone number
  function updateProfile(name: string, email: string, phone: string) {
    // Do nothing if nobody is signed in
    if (!user) return;

    // Replace only the matching user's details in the users array
    const updatedUsers = users.map((u) => {
      if (u.id === user.id) {
        return { ...u, name, email, phone };
      }
      return u;
    });

    // Save the updated users array
    setUsers(updatedUsers);
  }

  // Add a new shipping address to the current user's account
  function addAddress(address: AddressInput) {
    // Do nothing if nobody is signed in
    if (!user) return;

    // Make it default automatically if it is the user's first address
    const isFirstAddress = user.addresses.length === 0;
    const makeDefault = address.isDefault || isFirstAddress;

    // Build the new Address object with a unique ID
    const newAddress: Address = {
      id: `a${Date.now()}`,
      label: address.label,
      street: address.street,
      city: address.city,
      postalCode: address.postalCode,
      country: address.country,
      isDefault: makeDefault,
    };

    // If this new address is default, clear isDefault on existing addresses
    const updatedAddresses = user.addresses.map((a) => ({
      ...a,
      isDefault: makeDefault ? false : a.isDefault,
    }));
    // Append the new address to the list
    updatedAddresses.push(newAddress);

    // Save the updated addresses onto the active user
    setUsers(users.map((u) => (u.id === user.id ? { ...u, addresses: updatedAddresses } : u)));
  }

  // Update an existing shipping address by its ID
  function updateAddress(id: string, address: AddressInput) {
    // Do nothing if nobody is signed in
    if (!user) return;

    // Replace the edited address and unset other defaults if needed
    const updatedAddresses = user.addresses.map((a) => {
      if (a.id === id) {
        return { ...address, id };
      }
      if (address.isDefault) {
        return { ...a, isDefault: false };
      }
      return a;
    });

    // Save the updated addresses onto the active user
    setUsers(users.map((u) => (u.id === user.id ? { ...u, addresses: updatedAddresses } : u)));
  }

  // Remove a saved address by its ID
  function deleteAddress(id: string) {
    // Do nothing if nobody is signed in
    if (!user) return;

    // Keep every address except the deleted one
    const remaining = user.addresses.filter((a) => a.id !== id);
    // If no default address remains, make the first remaining address default
    if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }

    // Save the remaining addresses onto the active user
    setUsers(users.map((u) => (u.id === user.id ? { ...u, addresses: remaining } : u)));
  }

  // Mark one address as the user's default address
  function setDefaultAddress(id: string) {
    // Do nothing if nobody is signed in
    if (!user) return;

    // Set isDefault to true only for the chosen address ID
    const updatedAddresses = user.addresses.map((a) => ({
      ...a,
      isDefault: a.id === id,
    }));

    // Save the updated addresses onto the active user
    setUsers(users.map((u) => (u.id === user.id ? { ...u, addresses: updatedAddresses } : u)));
  }

  // Create new orders (grouped by store) when the user checks out their bag
  function placeOrder(items: CartItem[], shippingFee: number) {
    // Collect each unique store ID from the bag items
    const storeIds: string[] = [];
    for (const item of items) {
      if (!storeIds.includes(item.storeId)) {
        storeIds.push(item.storeId);
      }
    }

    // Format today's date as YYYY-MM-DD
    const today = new Date().toISOString().slice(0, 10);

    // Create one order per store so each seller receives their own items
    const newOrders: SellerOrder[] = storeIds.map((storeId, index) => {
      // Filter bag items belonging to this store
      const storeItems = items.filter((item) => item.storeId === storeId);
      // Calculate the subtotal for this store's items
      const subtotal = storeItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      // Apply the shipping fee to the first order
      const shipping = index === 0 ? shippingFee : 0;

      // Return the new order object
      return {
        id: `NX-${Math.floor(1000 + Math.random() * 9000)}`, // Random 4-digit order number
        userId: currentUserId, // Link the order to the signed-in user
        customerId: null, // No separate customer ID needed for shopper orders
        storeId, // Store that fulfills this order
        date: today, // Order date
        status: 'processing', // New orders start as processing
        items: storeItems.map((item) => ({
          productId: item.productId,
          name: item.name,
          qty: item.quantity,
          price: item.price,
        })),
        subtotal,
        shipping,
        total: subtotal + shipping,
      };
    });

    // Put the newest orders at the top of the orders list
    setOrders([...newOrders, ...orders]);
  }

  // Provide the auth state and helper functions to all child components
  return (
    <AuthContext.Provider
      value={{
        users,
        user,
        orders,
        login,
        register,
        logout,
        updateProfile,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
        placeOrder,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
