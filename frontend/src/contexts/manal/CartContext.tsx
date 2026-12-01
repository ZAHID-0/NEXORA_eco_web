import React, { createContext, useContext, useState, useEffect } from 'react';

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

interface CartContextType {
  items: CartItem[];
  savedForLater: CartItem[];
  totalCount: number;
  itemsSubtotal: number;
  shippingFee: number;
  estimatedTotal: number;
  isFreeShipping: boolean;
  freeShippingThreshold: number;
  amountUntilFreeShipping: number;
  groupedByStore: StoreCartGroup[];
  addToCart: (item: Omit<CartItem, 'id'>) => void;
  updateQuantity: (id: string, delta: number) => void;
  setQuantity: (id: string, quantity: number) => void;
  removeFromCart: (id: string) => void;
  saveForLater: (id: string) => void;
  moveToCart: (id: string) => void;
  removeSaved: (id: string) => void;
  clearCart: () => void;
}

const CART_STORAGE_KEY = 'nexora_cart_items';
const SAVED_STORAGE_KEY = 'nexora_saved_items';

const initialBagItems: CartItem[] = [
  {
    id: 'cart_1',
    productId: 'p1',
    name: 'Studio Wireless Headphones',
    storeId: 's1',
    storeName: 'Northline Studio',
    storeBadge: 'NS',
    price: 148,
    oldPrice: 189,
    quantity: 1,
    image: '/images/products/headphones.webp',
    variant: 'Color: Midnight blue · Ships in 1–2 days',
    shippingNote: 'Ships in 1–2 days',
  },
  {
    id: 'cart_2',
    productId: 'p5',
    name: 'The Everyday Shoulder Bag',
    storeId: 's2',
    storeName: 'Morrow & Muse',
    storeBadge: 'MM',
    price: 126,
    oldPrice: 158,
    quantity: 1,
    image: '/images/products/backpack.webp',
    variant: 'Color: Tan · Ships in 1–2 days',
    shippingNote: 'Ships in 1–2 days',
  },
  {
    id: 'cart_3',
    productId: 'p13',
    name: 'Cloudstep Runner',
    storeId: 's5',
    storeName: 'Fieldwork Studio',
    storeBadge: 'FS',
    price: 94,
    oldPrice: null,
    quantity: 1,
    image: '/images/products/sneaker.webp',
    variant: 'Size: 42 · Ships in 2–3 days',
    shippingNote: 'Ships in 2–3 days',
  },
];

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(initialBagItems));
      return initialBagItems;
    } catch {
      return initialBagItems;
    }
  });

  const [savedForLater, setSavedForLater] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(SAVED_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error(e);
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedForLater));
    } catch (e) {
      console.error(e);
    }
  }, [savedForLater]);

  const addToCart = (newItem: Omit<CartItem, 'id'>) => {
    setItems((prev) => {
      const existing = prev.find(
        (i) => i.productId === newItem.productId && i.variant === newItem.variant
      );
      if (existing) {
        return prev.map((i) =>
          i.id === existing.id
            ? { ...i, quantity: i.quantity + (newItem.quantity || 1) }
            : i
        );
      }
      const itemWithId: CartItem = {
        ...newItem,
        id: 'cart_' + Date.now() + Math.random().toString(36).substring(2, 6),
      };
      return [...prev, itemWithId];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const setQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  };

  const removeFromCart = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const saveForLater = (id: string) => {
    const itemToSave = items.find((i) => i.id === id);
    if (!itemToSave) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
    setSavedForLater((prev) => [...prev, itemToSave]);
  };

  const moveToCart = (id: string) => {
    const itemToMove = savedForLater.find((i) => i.id === id);
    if (!itemToMove) return;
    setSavedForLater((prev) => prev.filter((i) => i.id !== id));
    setItems((prev) => [...prev, itemToMove]);
  };

  const removeSaved = (id: string) => {
    setSavedForLater((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const itemsSubtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const freeShippingThreshold = 75;
  const isFreeShipping = itemsSubtotal >= freeShippingThreshold;
  const shippingFee = items.length === 0 ? 0 : isFreeShipping ? 0 : 6;
  const estimatedTotal = itemsSubtotal + shippingFee;
  const amountUntilFreeShipping = Math.max(0, freeShippingThreshold - itemsSubtotal);

  // Group items by store
  const storeGroupsMap = new Map<string, CartItem[]>();
  items.forEach((item) => {
    const groupKey = item.storeId || item.storeName;
    if (!storeGroupsMap.has(groupKey)) {
      storeGroupsMap.set(groupKey, []);
    }
    storeGroupsMap.get(groupKey)!.push(item);
  });

  const groupedByStore: StoreCartGroup[] = Array.from(storeGroupsMap.entries()).map(
    ([, storeItems]) => {
      const first = storeItems[0];
      const subtotal = storeItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
      const storeBadge =
        first.storeBadge ||
        first.storeName
          .split(' ')
          .map((w) => w[0])
          .slice(0, 2)
          .join('')
          .toUpperCase();

      return {
        storeId: first.storeId,
        storeName: first.storeName,
        storeBadge,
        items: storeItems,
        subtotal,
      };
    }
  );

  return (
    <CartContext.Provider
      value={{
        items,
        savedForLater,
        totalCount,
        itemsSubtotal,
        shippingFee,
        estimatedTotal,
        isFreeShipping,
        freeShippingThreshold,
        amountUntilFreeShipping,
        groupedByStore,
        addToCart,
        updateQuantity,
        setQuantity,
        removeFromCart,
        saveForLater,
        moveToCart,
        removeSaved,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
