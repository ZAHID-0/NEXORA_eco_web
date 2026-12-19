import { useState } from 'react';
import type {
  CartLine,
  MarketplaceContextValue,
  MarketplaceProviderProps,
  ProductRatingDisplay,
} from '../../types/zahid';
import { MarketplaceContext } from './marketplaceContext';

const PRODUCT_RATINGS_STORAGE_KEY = 'nexora-product-ratings';

function loadProductRatings(): { ratings: Record<string, number>; error: string | null } {
  try {
    const storedRatings = window.localStorage.getItem(PRODUCT_RATINGS_STORAGE_KEY);
    if (!storedRatings) return { ratings: {}, error: null };

    const parsed: unknown = JSON.parse(storedRatings);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Saved product ratings have an invalid format.');
    }

    const ratings = Object.fromEntries(
      Object.entries(parsed).filter((entry): entry is [string, number] =>
        Number.isInteger(entry[1]) && entry[1] >= 1 && entry[1] <= 5,
      ),
    );
    return { ratings, error: null };
  } catch (error) {
    console.error('Unable to load saved product ratings.', error);
    return {
      ratings: {},
      error: 'Saved ratings could not be loaded from this browser.',
    };
  }
}

function sameCartLine(item: CartLine, productId: string, variant?: string) {
  return item.productId === productId && item.variant === variant;
}

export function MarketplaceProvider({ children }: MarketplaceProviderProps) {
  const [favoriteProductIds, setFavoriteProductIds] = useState<string[]>([]);
  const [followedStoreIds, setFollowedStoreIds] = useState<string[]>([]);
  const [cartItems, setCartItems] = useState<CartLine[]>([]);
  const [savedItems, setSavedItems] = useState<CartLine[]>([]);
  const [initialRatings] = useState(loadProductRatings);
  const [ratingsByProductId, setRatingsByProductId] = useState(initialRatings.ratings);
  const [ratingError, setRatingError] = useState<string | null>(initialRatings.error);

  function rateProduct(productId: string, rating: number) {
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return false;

    const updatedRatings = { ...ratingsByProductId, [productId]: rating };
    try {
      window.localStorage.setItem(PRODUCT_RATINGS_STORAGE_KEY, JSON.stringify(updatedRatings));
    } catch (error) {
      console.error('Unable to save product rating.', error);
      setRatingError('Your rating could not be saved in this browser.');
      return false;
    }

    setRatingsByProductId(updatedRatings);
    setRatingError(null);
    return true;
  }

  function getProductRating(
    productId: string,
    baseRating: number,
    baseRatingCount: number,
  ): ProductRatingDisplay {
    const userRating = ratingsByProductId[productId] ?? null;
    const ratingCount = baseRatingCount + (userRating === null ? 0 : 1);
    const totalRating = baseRating * baseRatingCount + (userRating ?? 0);

    return {
      rating: ratingCount > 0 ? totalRating / ratingCount : 0,
      ratingCount,
      userRating,
    };
  }

  function toggleFavorite(productId: string) {
    const isFavorite = favoriteProductIds.includes(productId);
    setFavoriteProductIds((current) => isFavorite
      ? current.filter((id) => id !== productId)
      : [...current, productId]);
    if (!isFavorite && !cartItems.some((item) => item.productId === productId)) {
      setSavedItems((current) => current.some((item) => item.productId === productId)
        ? current
        : [...current, { productId, quantity: 1 }]);
    }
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
    ratingsByProductId,
    ratingError,
    toggleFavorite,
    toggleFollow,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    saveForLater,
    moveToCart,
    removeSavedItem,
    rateProduct,
    getProductRating,
  };

  return (
    <MarketplaceContext.Provider value={value}>
      {children}
    </MarketplaceContext.Provider>
  );
}
