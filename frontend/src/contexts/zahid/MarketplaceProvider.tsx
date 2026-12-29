import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  CartLine,
  MarketplaceContextValue,
  MarketplaceProviderProps,
  ProductRatingDisplay,
} from '../../types/zahid';
import {
  addBagItem,
  clearBackendBag,
  fetchBagItems,
  removeBagItem,
  updateBagItemQuantity,
} from '../../services/zahid/bagService';
import {
  fetchBackendLikedProductIds,
  setBackendProductLike,
} from '../../services/oussama/likeService';
import { fetchFollowedStoreIds, followStore, unfollowStore } from '../../services/oussama/followService';
import { useAuthUser } from '../../services/zahid/useAuthUser';
import { notifyRequestError, notifyUser } from '../../services/zahid/notifications';
import { ApiError } from '../../services/zahid/api';
import { MarketplaceContext } from './marketplaceContext';

function sameCartLine(item: CartLine, productId: string, variant?: string, variantId?: string) {
  return item.productId === productId
    && (variantId ? item.variantId === variantId : (item.variant ?? '') === (variant ?? ''));
}

function lineKey(productId: string, variant?: string, variantId?: string): string {
  return `${productId}::${variantId ?? variant ?? ''}`;
}

export function MarketplaceProvider({ children }: MarketplaceProviderProps) {
  const { user, isDemo } = useAuthUser();
  const isRealShopper = Boolean(user && !isDemo && user.role === 'shopper');
  const userId = user?.id;

  const [favoriteProductIds, setFavoriteProductIds] = useState<string[]>([]);
  const [favoriteOwnerId, setFavoriteOwnerId] = useState<number | null>(null);
  const [followedStoreIds, setFollowedStoreIds] = useState<string[]>([]);
  const [followerCountsByStoreId, setFollowerCountsByStoreId] = useState<Record<string, number>>({});
  const [followOwnerId, setFollowOwnerId] = useState<number | null>(null);
  const [cartItems, setCartItems] = useState<CartLine[]>([]);
  const [bagOwnerId, setBagOwnerId] = useState<number | null>(null);
  const [bagReloading, setBagReloading] = useState(false);
  const [bagError, setBagError] = useState<string | null>(null);
  const ratingsByProductId: Record<string, number> = {};
  const ratingError: string | null = null;
  const bagIdMapRef = useRef<Map<string, number>>(new Map());
  const currentFavoriteIds = isRealShopper && favoriteOwnerId === userId ? favoriteProductIds : [];
  const currentFollowedStoreIds = isRealShopper && followOwnerId === userId ? followedStoreIds : [];

  function applyBagItems(items: Awaited<ReturnType<typeof fetchBagItems>>, ownerId: number) {
      const map = new Map<string, number>();
      const lines: CartLine[] = items.map((item) => {
        const variant = item.variant ?? undefined;
        const variantId = String(item.product_variant_id);
        map.set(lineKey(String(item.product_id), variant, variantId), item.id);
        return {
          productId: String(item.product_id),
          quantity: item.quantity,
          variant,
          variantName: item.option_name,
          variantId,
          variantStock: item.variant_stock,
          productSnapshot: {
            name: item.product.name,
            price: item.product.price,
            oldPrice: item.product.old_price,
            image: item.product.image_url,
            status: item.product.status,
            storeId: String(item.product.store_id),
            storeName: item.product.store_name,
          },
        };
      });
      bagIdMapRef.current = map;
      setCartItems(lines);
      setBagOwnerId(ownerId);
  }

  useEffect(() => {
    if (!isRealShopper || userId === undefined) return undefined;

    let active = true;
    fetchBagItems()
      .then((items) => {
        if (!active) return;
        applyBagItems(items, userId);
        setBagError(null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setBagOwnerId(userId);
        setBagError(error instanceof ApiError
          ? error.message
          : 'Your shopping bag could not be loaded.');
      });

    return () => { active = false; };
  }, [isRealShopper, userId]);

  useEffect(() => {
    if (!isRealShopper || userId === undefined) return undefined;

    let active = true;
    fetchFollowedStoreIds()
      .then(({ followedStoreIds: ids }) => {
        if (!active) return;
        setFollowedStoreIds(ids.map(String));
        setFollowOwnerId(userId);
      })
      .catch((error: unknown) => {
        if (active) notifyRequestError(error, 'Your followed stores could not be loaded.');
      });

    return () => { active = false; };
  }, [isRealShopper, userId]);

  useEffect(() => {
    if (!isRealShopper || userId === undefined) return undefined;

    let active = true;
    fetchBackendLikedProductIds()
      .then((ids) => {
        if (!active) return;
        setFavoriteProductIds(ids);
        setFavoriteOwnerId(userId);
      })
      .catch((error: unknown) => {
        if (active) notifyRequestError(error, 'Your liked products could not be loaded.');
      });

    return () => { active = false; };
  }, [isRealShopper, userId]);

  const reloadBag = useCallback(async () => {
    if (!isRealShopper || userId === undefined) return;
    setBagReloading(true);
    setBagError(null);
    try {
      applyBagItems(await fetchBagItems(), userId);
    } catch (error) {
      const message = error instanceof ApiError
        ? error.message
        : 'Your shopping bag could not be loaded.';
      setBagError(message);
      notifyRequestError(error, message);
    } finally {
      setBagReloading(false);
    }
  }, [isRealShopper, userId]);

  function getProductRating(
    baseRating: number,
    baseRatingCount: number,
  ): ProductRatingDisplay {
    return {
      rating: baseRating,
      ratingCount: baseRatingCount,
      userRating: null,
    };
  }

  async function toggleFavorite(productId: string) {
    const isFavorite = currentFavoriteIds.includes(productId);
    if (!isRealShopper) {
      notifyUser('Please sign in as a shopper to like products.');
      return false;
    }

    try {
      await setBackendProductLike(productId, !isFavorite);
    } catch (error) {
      notifyRequestError(error, 'The product like could not be updated.');
      return false;
    }

    setFavoriteOwnerId(userId ?? null);
    setFavoriteProductIds((current) => {
      const base = favoriteOwnerId === userId ? current : [];
      return isFavorite
        ? base.filter((id) => id !== productId)
        : base.includes(productId) ? base : [...base, productId];
    });
    return true;
  }

  async function toggleFollow(storeId: string) {
    const isFollowing = currentFollowedStoreIds.includes(storeId);
    if (!isRealShopper) {
      notifyUser('Please sign in as a shopper to follow stores.');
      return false;
    }
    try {
      const result = await (isFollowing ? unfollowStore(storeId) : followStore(storeId));
      setFollowerCountsByStoreId((current) => ({
        ...current,
        [storeId]: result.followers_count,
      }));
    } catch (error) {
      notifyRequestError(error, 'The store follow could not be updated.');
      return false;
    }
    setFollowOwnerId(userId ?? null);
    setFollowedStoreIds((current) => {
      const base = followOwnerId === userId ? current : [];
      return isFollowing
        ? base.filter((id) => id !== storeId)
        : base.includes(storeId) ? base : [...base, storeId];
    });
    return true;
  }

  async function addToCart(
    productId: string,
    quantity = 1,
    variant?: string,
    selectedVariantId?: string,
    variantName?: string,
  ) {
    if (!isRealShopper) {
      notifyUser('Please sign in as a shopper to add products to your bag.');
      return false;
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      notifyUser('Choose a quantity of at least one.');
      return false;
    }
    if (Number.isNaN(Number(productId)) || !selectedVariantId) {
      notifyUser('Select an available product option before adding it to your bag.');
      return false;
    }

    try {
      const saved = await addBagItem(selectedVariantId, quantity);
      const variantId = String(saved.product_variant_id);
      bagIdMapRef.current.set(lineKey(productId, saved.variant ?? variant, variantId), saved.id);
      setCartItems((current) => {
        const existing = current.find((item) =>
          item.productId === productId && item.variantId === variantId,
        );
        const newLine: CartLine = {
          productId,
          quantity: saved.quantity,
          variant: saved.variant ?? variant,
          variantName: saved.option_name || variantName,
          variantId,
          variantStock: saved.variant_stock,
          productSnapshot: {
            name: saved.product.name,
            price: saved.product.price,
            oldPrice: saved.product.old_price,
            image: saved.product.image_url,
            status: saved.product.status,
            storeId: String(saved.product.store_id),
            storeName: saved.product.store_name,
          },
        };
        return existing
          ? current.map((item) => item === existing ? newLine : item)
          : [...current, newLine];
      });
      setBagError(null);
      return true;
    } catch (error) {
      notifyRequestError(error, 'The product could not be added to your bag.');
      return false;
    }
  }

  async function updateCartQuantity(
    productId: string,
    quantity: number,
    variant?: string,
    variantId?: string,
  ) {
    const item = cartItems.find((line) => sameCartLine(line, productId, variant, variantId));
    if (!item || !Number.isInteger(quantity) || quantity < 1) return false;
    const bagId = bagIdMapRef.current.get(lineKey(productId, variant, item.variantId));
    if (!isRealShopper || !bagId) {
      notifyUser('This bag item is not available on the server. Refresh your bag and try again.');
      return false;
    }

    try {
      const saved = await updateBagItemQuantity(bagId, quantity);
      setCartItems((current) => current.map((line) => sameCartLine(
        line,
        productId,
        variant,
        item.variantId,
      ) ? { ...line, quantity: saved.quantity, variantStock: saved.variant_stock } : line));
      return true;
    } catch (error) {
      notifyRequestError(error, 'The bag quantity could not be updated.');
      return false;
    }
  }

  async function removeFromCart(productId: string, variant?: string, variantId?: string) {
    const item = cartItems.find((line) => sameCartLine(line, productId, variant, variantId));
    if (!item) return false;
    const key = lineKey(productId, variant, item.variantId);
    const bagId = bagIdMapRef.current.get(key);
    if (!isRealShopper || !bagId) {
      notifyUser('This bag item is not available on the server. Refresh your bag and try again.');
      return false;
    }

    try {
      await removeBagItem(bagId);
      bagIdMapRef.current.delete(key);
      setCartItems((current) => current.filter((line) =>
        !sameCartLine(line, productId, variant, item.variantId),
      ));
      return true;
    } catch (error) {
      notifyRequestError(error, 'The item could not be removed from your bag.');
      return false;
    }
  }

  async function clearCart() {
    try {
      await clearBackendBag();
      bagIdMapRef.current.clear();
      setCartItems([]);
      setBagError(null);
      return true;
    } catch (error) {
      notifyRequestError(error, 'Your bag could not be cleared.');
      return false;
    }
  }

  const value: MarketplaceContextValue = {
    favoriteProductIds: currentFavoriteIds,
    followedStoreIds: currentFollowedStoreIds,
    followerCountsByStoreId,
    cartItems: isRealShopper && bagOwnerId === user?.id ? cartItems : [],
    bagLoading: isRealShopper && bagOwnerId !== user?.id || bagReloading,
    bagError: isRealShopper && bagOwnerId === user?.id ? bagError : null,
    reloadBag,
    ratingsByProductId,
    ratingError,
    toggleFavorite,
    toggleFollow,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    getProductRating,
  };

  return (
    <MarketplaceContext.Provider value={value}>
      {children}
    </MarketplaceContext.Provider>
  );
}
