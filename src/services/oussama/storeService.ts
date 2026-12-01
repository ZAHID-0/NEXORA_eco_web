import storesJson from '../../data/zahid/stores.json';
import type { StoreSettings } from './types';

const STORAGE_KEY = 'nexora_seller_stores_v1';
export const CURRENT_STORE_ID = 's1';

// Add default customization fields if they are not in the JSON yet
function withDefaults(store: StoreSettings): StoreSettings {
  return {
    ...store,
    categories: store.categories ?? [store.category],
    font: store.font ?? 'sans',
    corners: store.corners ?? 'rounded',
    landingLayout: store.landingLayout ?? 'hero',
    sections: store.sections ?? {
      featuredProducts: true,
      visitsBadge: true,
      aboutSection: true,
      shippingTab: true,
      reviews: false,
    },
    email: store.email ?? 'contact@nexora.test',
    phone: store.phone ?? '+212 600 000 002',
    website: store.website ?? `https://nexora.test/stores/${store.id}`,
    pickupNote: store.pickupNote ?? `Orders are packed directly in ${store.city}.`,
    published: store.published ?? true,
  };
}

// Read all stores from localStorage (or seed from JSON on first visit)
function loadStores(): StoreSettings[] {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    return JSON.parse(saved) as StoreSettings[];
  }
  const initial = storesJson as StoreSettings[];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

// Get the logged-in seller's store (Later: GET /api/seller/store)
export function getSellerStore(storeId: string = CURRENT_STORE_ID): StoreSettings {
  const stores = loadStores();
  const found = stores.find((s) => s.id === storeId);
  return withDefaults(found ?? stores[0]);
}

// Save changes to the seller's store (Later: PUT /api/seller/store)
export function saveSellerStore(updatedStore: StoreSettings): StoreSettings {
  const stores = loadStores();
  const next = stores.map((s) => (s.id === updatedStore.id ? updatedStore : s));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return withDefaults(updatedStore);
}
