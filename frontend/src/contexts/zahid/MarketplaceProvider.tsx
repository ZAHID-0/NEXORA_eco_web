import { useEffect, useRef, useState } from 'react';
import type {
  CartLine,
  MarketplaceContextValue,
  MarketplaceProviderProps,
  ProductRatingDisplay,
} from '../../types/zahid';
import {
  addBagItem,
  fetchBagItems,
  removeBagItem,
} from '../../services/zahid/bagService';
import { fetchLikedProductIds, toggleBackendProductLike } from '../../services/oussama/likeService';
import { followStore, unfollowStore } from '../../services/oussama/followService';
import { useAuthUser } from '../../services/zahid/useAuthUser';
import { MarketplaceContext } from './marketplaceContext';

const PRODUCT_RATINGS_STORAGE_KEY = 'nexora-product-ratings';
const CART_STORAGE_KEY = 'nexora-cart-items';
const SAVED_STORAGE_KEY = 'nexora-saved-items';
const FAVORITES_STORAGE_KEY = 'nexora-favorite-ids';
const FOLLOWS_STORAGE_KEY = 'nexora-follow-ids';

function loadJsonArray<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function saveJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors.
  }
}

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
  return item.productId === productId && (item.variant ?? '') === (variant ?? '');
}

function lineKey(productId: string, variant?: string): string {
  return `${productId}::${variant ?? ''}`;
}

export function MarketplaceProvider({ children }: MarketplaceProviderProps) {
  const { user, isDemo } = useAuthUser();
  const isRealShopper = Boolean(user && !isDemo && user.role === 'shopper');

  const [favoriteProductIds, setFavoriteProductIds] = useState<string[]>(() => loadJsonArray<string>(FAVORITES_STORAGE_KEY));
  const [followedStoreIds, setFollowedStoreIds] = useState<string[]>(() => loadJsonArray<string>(FOLLOWS_STORAGE_KEY));
  const [cartItems, setCartItems] = useState<CartLine[]>(() => loadJsonArray<CartLine>(CART_STORAGE_KEY));
  const [savedItems, setSavedItems] = useState<CartLine[]>(() => loadJsonArray<CartLine>(SAVED_STORAGE_KEY));
  const [initialRatings] = useState(loadProductRatings);
  const [ratingsByProductId, setRatingsByProductId] = useState(initialRatings.ratings);
  const [ratingError, setRatingError] = useState<string | null>(initialRatings.error);
  const bagIdMapRef = useRef<Map<string, number>>(new Map());

  useEffect(() => { saveJson(CART_STORAGE_KEY, cartItems); }, [cartItems]);
  useEffect(() => { saveJson(SAVED_STORAGE_KEY, savedItems); }, [savedItems]);
  useEffect(() => { saveJson(FAVORITES_STORAGE_KEY, favoriteProductIds); }, [favoriteProductIds]);
  useEffect(() => { saveJson(FOLLOWS_STORAGE_KEY, followedStoreIds); }, [followedStoreIds]);

  // Sync liked products & bag items from MySQL for signed-in real shoppers.
  useEffect(() => {
    if (!isRealShopper) return;
    let active = true;

    fetchLikedProductIds()
      .then((ids) => {
        if (active) setFavoriteProductIds(ids);
      })
      .catch(() => {
        // Keep local likes if backend is unreachable.
      });

    fetchBagItems()
      .then((items) => {
        if (!active) return;
        const map = new Map<string, number>();
        const lines: CartLine[] = items.map((item) => {
          const variant = item.variant ?? undefined;
          map.set(lineKey(String(item.product_id), variant), item.id);
          return {
            productId: String(item.product_id),
            quantity: item.quantity,
            variant,
          };
        });
        bagIdMapRef.current = map;
        setCartItems(lines);
      })
      .catch(() => {
        // Keep local bag if backend is unreachable.
      });

    return () => { active = false; };
  }, [isRealShopper]);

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
    } else if (isFavorite) {
      setSavedItems((current) => current.filter((item) => item.productId !== productId));
    }

    if (isRealShopper) {
      void toggleBackendProductLike(productId).catch(() => {});
    }
  }

  function toggleFollow(storeId: string) {
    const isFollowing = followedStoreIds.includes(storeId);
    setFollowedStoreIds((current) => isFollowing
      ? current.filter((id) => id !== storeId)
      : [...current, storeId]);
    if (isRealShopper) {
      void (isFollowing ? unfollowStore(storeId) : followStore(storeId)).catch(() => {
        setFollowedStoreIds((current) => isFollowing
          ? [...current, storeId]
          : current.filter((id) => id !== storeId));
      });
    }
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

    if (isRealShopper && !Number.isNaN(Number(productId))) {
      void addBagItem(productId, quantity, variant)
        .then((saved) => {
          bagIdMapRef.current.set(lineKey(productId, variant), saved.id);
        })
        .catch(() => {});
    }
  }

  function updateCartQuantity(productId: string, quantity: number, variant?: string) {
    const safeQty = Math.max(1, quantity);
    setCartItems((current) => current.map((item) => sameCartLine(item, productId, variant)
      ? { ...item, quantity: safeQty }
      : item));

    if (isRealShopper) {
      // The backend bag stores variants, not quantities.
      void bagIdMapRef.current;
    }
  }

  function removeFromCart(productId: string, variant?: string) {
    setCartItems((current) => current.filter((item) => !sameCartLine(item, productId, variant)));

    if (isRealShopper) {
      const key = lineKey(productId, variant);
      const bagId = bagIdMapRef.current.get(key);
      if (bagId) {
        bagIdMapRef.current.delete(key);
        void removeBagItem(bagId).catch(() => {});
      }
    }
  }

  function saveForLater(productId: string, variant?: string) {
    const itemToSave = cartItems.find((item) => sameCartLine(item, productId, variant));
    if (!itemToSave) return;

    removeFromCart(productId, variant);
    setSavedItems((saved) => saved.some((item) => sameCartLine(item, productId, variant))
      ? saved
      : [...saved, itemToSave]);
  }

  function moveToCart(productId: string, variant?: string) {
    const savedItem = savedItems.find((item) => sameCartLine(item, productId, variant));
    if (!savedItem) return;

    setSavedItems((current) => current.filter((item) => !sameCartLine(item, productId, variant)));
    addToCart(savedItem.productId, savedItem.quantity, savedItem.variant);
  }

  function removeSavedItem(productId: string, variant?: string) {
    setSavedItems((current) => current.filter((item) => !sameCartLine(item, productId, variant)));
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
