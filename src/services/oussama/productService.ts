import productsJson from '../../data/zahid/products.json';
import { CURRENT_STORE_ID } from './storeService';
import type { Product } from './types';

const STORAGE_KEY = 'nexora_seller_products_v1';

// Read all products from localStorage (or seed from JSON on first visit)
function loadProducts(): Product[] {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    return JSON.parse(saved) as Product[];
  }
  const initial = productsJson as Product[];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

// Get all products for this seller's store (Later: GET /api/seller/products)
export function getSellerProducts(storeId: string = CURRENT_STORE_ID): Product[] {
  const all = loadProducts();
  return all
    .filter((p) => p.storeId === storeId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// Find one product by ID for editing
export function getSellerProductById(productId: string): Product | undefined {
  return loadProducts().find((p) => p.id === productId);
}

// Create a new product (Later: POST /api/seller/products)
export function createSellerProduct(
  data: Omit<Product, 'id' | 'createdAt'>
): Product {
  const all = loadProducts();
  const newProduct: Product = {
    ...data,
    id: `p-${Date.now()}`,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify([newProduct, ...all]));
  return newProduct;
}

// Update an existing product (Later: PUT /api/seller/products/:id)
export function updateSellerProduct(
  productId: string,
  changes: Partial<Product>
): Product | null {
  const all = loadProducts();
  let updated: Product | null = null;

  const next = all.map((p) => {
    if (p.id === productId) {
      updated = { ...p, ...changes };
      return updated;
    }
    return p;
  });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return updated;
}

// Delete a product (Later: DELETE /api/seller/products/:id)
export function deleteSellerProduct(productId: string): void {
  const all = loadProducts();
  const next = all.filter((p) => p.id !== productId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}
