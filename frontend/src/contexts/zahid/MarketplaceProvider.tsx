import { useState } from 'react';
import type { CartLine, MarketplaceContextValue, MarketplaceProviderProps } from '../../types/zahid';
import { MarketplaceContext } from './marketplaceContext';

function sameCartLine(item: CartLine, productId: string, variant?: string) {
  return item.productId === productId && item.variant === variant;
}

export function MarketplaceProvider({ children }: MarketplaceProviderProps) {
  const [favoriteProductIds, setFavoriteProductIds] = useState<string[]>([]);
  const [followedStoreIds, setFollowedStoreIds] = useState<string[]>([]);
  const [cartItems, setCartItems] = useState<CartLine[]>([]);
  const [savedItems, setSavedItems] = useState<CartLine[]>([]);

  function toggleFavorite(productId: string) {
    setFavoriteProductIds((current) => current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [...current, productId]);
    // TODO: Call the favorites service when the backend is connected.
  }

  function toggleFollow(storeId: string) {
    setFollowedStoreIds((current) => current.includes(storeId)
      ? current.filter((id) => id !== storeId)
      : [...current, storeId]);
    // TODO: Call the store follow service when the backend is connected.
  }

  function addToCart(productId: string, quantity = 1, variant?: string) {
    setCartItems((current) => {
      const existing = current.find((item) => sameCartLine(item, productId, variant));
      if (!existing) return [...current, { productId, quantity, variant }];

      return current.map((item) => sameCartLine(item, productId, variant)
        ? { ...item, quantity: item.quantity + quantity }
        : item);
    });
    setSavedItems((current) => current.filter((item) => !sameCartLine(item, productId, variant)));
    // TODO: Call the cart service when the backend is connected.
  }

  function updateCartQuantity(productId: string, quantity: number, variant?: string) {
    setCartItems((current) => current.map((item) => sameCartLine(item, productId, variant)
      ? { ...item, quantity: Math.max(1, quantity) }
      : item));
    // TODO: Call the cart service when the backend is connected.
  }

  function removeFromCart(productId: string, variant?: string) {
    setCartItems((current) => current.filter((item) => !sameCartLine(item, productId, variant)));
    // TODO: Call the cart service when the backend is connected.
  }

  function saveForLater(productId: string, variant?: string) {
    const itemToSave = cartItems.find((item) => sameCartLine(item, productId, variant));
    if (!itemToSave) return;

    setCartItems((current) => current.filter((item) => !sameCartLine(item, productId, variant)));
    setSavedItems((saved) => saved.some((item) => sameCartLine(item, productId, variant))
      ? saved
      : [...saved, itemToSave]);
    // TODO: Call the saved-items service when the backend is connected.
  }

  function moveToCart(productId: string, variant?: string) {
    const savedItem = savedItems.find((item) => sameCartLine(item, productId, variant));
    if (!savedItem) return;

    setSavedItems((current) => current.filter((item) => !sameCartLine(item, productId, variant)));
    setCartItems((current) => {
      const existing = current.find((item) => sameCartLine(item, productId, variant));
      if (!existing) return [...current, savedItem];

      return current.map((item) => sameCartLine(item, productId, variant)
        ? { ...item, quantity: item.quantity + savedItem.quantity }
        : item);
    });
    // TODO: Call the cart service when the backend is connected.
  }

  function removeSavedItem(productId: string, variant?: string) {
    setSavedItems((current) => current.filter((item) => !sameCartLine(item, productId, variant)));
    // TODO: Call the saved-items service when the backend is connected.
  }

  const value: MarketplaceContextValue = {
    favoriteProductIds,
    followedStoreIds,
    cartItems,
    savedItems,
    toggleFavorite,
    toggleFollow,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    saveForLater,
    moveToCart,
    removeSavedItem,
  };

  return (
    <MarketplaceContext.Provider value={value}>
      {children}
    </MarketplaceContext.Provider>
  );
}
