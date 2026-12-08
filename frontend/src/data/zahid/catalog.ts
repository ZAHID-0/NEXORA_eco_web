import { fetchProducts } from './products';
import { fetchStores } from './stores';
import type { Product, Store } from '../../types/zahid';

export async function fetchCatalog(): Promise<{ products: Product[]; stores: Store[] }> {
  const [products, stores] = await Promise.all([fetchProducts(), fetchStores()]);
  return { products, stores };
}
