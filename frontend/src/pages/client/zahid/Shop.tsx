import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter } from 'lucide-react';
import { useDemoData } from '../../../contexts/data/DemoDataContext';
import { CategoryPills, MarketplacePage, Pagination, ProductGrid } from '../../../components/zahid/common/ZahidCommon';
import { fetchBackendProducts } from '../../../services/oussama/productService';
import { fetchBackendStores } from '../../../services/manal/storeService';
import { useAuthUser } from '../../../services/zahid/useAuthUser';
import type { Product, ProductSortOption, Store } from '../../../types/zahid';

const sortOptions: ProductSortOption[] = ['recommended', 'price-asc', 'price-desc', 'newest'];
const productsPerPage = 9;

function Shop() {
  const { products: demoProducts, stores: demoStores } = useDemoData();
  const { isDemo } = useAuthUser();
  const [searchParams, setSearchParams] = useSearchParams();

  const [backendProducts, setBackendProducts] = useState<Product[]>([]);
  const [backendStores, setBackendStores] = useState<Store[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    if (isDemo) return;
    let active = true;
    Promise.all([fetchBackendProducts(), fetchBackendStores()])
      .then(([prods, st]) => {
        if (!active) return;
        setBackendProducts(prods);
        setBackendStores(st);
        setLoadError('');
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLoadError(error instanceof Error ? error.message : 'Products could not be loaded.');
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => { active = false; };
  }, [isDemo, loadAttempt]);

  const products = isDemo ? demoProducts : backendProducts;
  const stores = isDemo ? demoStores : backendStores;
  const isLoading = !isDemo && !loaded;

  const categories = ['All products', ...Array.from(new Set(products.map((product) => product.category).filter(Boolean)))];
  const requestedCategory = searchParams.get('category');
  const selectedCategory = categories.find((category) => (
    category.toLowerCase() === requestedCategory?.toLowerCase()
  )) ?? 'All products';
  const searchTerm = (searchParams.get('q') ?? '').trim().toLowerCase();
  const [maxPrice, setMaxPrice] = useState(500);
  const [selectedStores, setSelectedStores] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<ProductSortOption>('recommended');
  const filterKey = `${searchTerm}|${selectedCategory}`;
  const [pagination, setPagination] = useState({ filterKey: '', page: 1 });
  const page = pagination.filterKey === filterKey ? pagination.page : 1;

  function setPage(nextPage: number) {
    setPagination({ filterKey, page: nextPage });
  }

  function selectCategory(category: string) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (category === 'All products') next.delete('category');
      else next.set('category', category);
      return next;
    });
    setPage(1);
  }

  function toggleStore(storeId: string) {
    setSelectedStores((current) => current.includes(storeId)
      ? current.filter((id) => id !== storeId)
      : [...current, storeId]);
    setPage(1);
  }

  function clearFilters() {
    setMaxPrice(500);
    setSelectedStores([]);
    setInStockOnly(false);
    setSortBy('recommended');
    setPage(1);
    setSearchParams({});
  }

  const visibleProducts = products
    .filter((product) => {
      const store = stores.find((entry) => entry.id === product.storeId);
      const storeName = store?.name ?? '';
      const storeCity = store?.city ?? '';
      const matchesCategory = selectedCategory === 'All products'
        || product.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch = !searchTerm
        || `${product.name} ${product.category} ${storeName} ${storeCity}`.toLowerCase().includes(searchTerm);
      const matchesPrice = product.price <= maxPrice;
      const matchesStore = selectedStores.length === 0 || selectedStores.includes(product.storeId);
      const matchesStock = !inStockOnly || product.stock > 0;
      return matchesCategory && matchesSearch && matchesPrice && matchesStore && matchesStock;
    })
    .sort((first, second) => {
      if (sortBy === 'price-asc') return first.price - second.price;
      if (sortBy === 'price-desc') return second.price - first.price;
      if (sortBy === 'newest') return (second.createdAt ?? '').localeCompare(first.createdAt ?? '');
      return 0;
    });

  const totalPages = Math.max(1, Math.ceil(visibleProducts.length / productsPerPage));
  const currentPage = Math.min(page, totalPages);
  const pageProducts = visibleProducts.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage,
  );

  return (
    <MarketplacePage>
      <p className="my-4 text-sm text-gray-500">Home / <span className="font-semibold text-gray-800">Shop all</span></p>

      <header className="my-4">
        <p className="text-xs font-semibold tracking-widest text-primary">
          THE NEXORA EDIT{isDemo ? ' · DEMO DATA' : ''}
        </p>
        <h1 className="my-1 text-4xl font-bold text-gray-800">Good things, all in one place.</h1>
        <p className="flex flex-wrap justify-between gap-2 text-sm font-semibold text-gray-500">
          <span>Discover thoughtful products from independent stores and makers.</span>
          <span className="font-bold text-gray-700">Showing {pageProducts.length} of {visibleProducts.length} products</span>
        </p>
      </header>

      {categories.length > 1 && (
        <CategoryPills
          categories={categories}
          selectedCategory={selectedCategory}
          onSelect={selectCategory}
        />
      )}

      <div className="my-6 flex items-start gap-6">
        <aside className="hidden w-60 shrink-0 space-y-5 rounded-xl border border-gray-200 bg-white p-5 md:block">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-gray-800"><Filter size={15} /> Filters</h2>
            <button type="button" onClick={clearFilters} className="cursor-pointer text-xs font-semibold text-primary hover:underline">Clear all</button>
          </div>

          <section className="space-y-2 border-b border-gray-100 pb-4">
            <h3 className="text-xs font-bold text-gray-800">Maximum price</h3>
            <div className="flex justify-between text-xs font-semibold text-gray-500">
              <span>0 Mad</span><span>{maxPrice} Mad</span>
            </div>
            <input
              type="range"
              min={0}
              max={500}
              value={maxPrice}
              aria-label="Maximum price"
              onChange={(event) => { setMaxPrice(Number(event.target.value)); setPage(1); }}
              className="w-full cursor-pointer accent-primary"
            />
          </section>

          {stores.length > 0 && (
            <fieldset className="space-y-2.5 border-b border-gray-100 pb-4">
              <legend className="mb-2 text-xs font-bold text-gray-800">Store</legend>
              <div className="space-y-2">
                {stores.slice(0, 6).map((store) => (
                  <label key={store.id} className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-gray-600">
                    <input
                      type="checkbox"
                      checked={selectedStores.includes(store.id)}
                      onChange={() => toggleStore(store.id)}
                      className="rounded border-gray-300 accent-primary"
                    />
                    <span>{store.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <label className="flex cursor-pointer items-center justify-between text-xs font-bold text-gray-800">
            In stock only
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(event) => { setInStockOnly(event.target.checked); setPage(1); }}
              className="rounded border-gray-300 accent-primary"
            />
          </label>
        </aside>

        <section className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-gray-800">{selectedCategory}</h2>
              <p className="text-xs font-semibold text-gray-500">Curated by people, made to keep.</p>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-gray-500">
              Sort by
              <select
                value={sortBy}
                onChange={(event) => {
                  const option = sortOptions.find((value) => value === event.target.value);
                  if (option) setSortBy(option);
                }}
                className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 outline-none"
              >
                <option value="recommended">Recommended</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest</option>
              </select>
            </label>
          </div>

          {isLoading ? (
            <p className="rounded-xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
              Loading products...
            </p>
          ) : loadError ? (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
              <p>{loadError}</p>
              <button type="button" onClick={() => {
                setLoaded(false);
                setLoadError('');
                setLoadAttempt((attempt) => attempt + 1);
              }} className="mt-3 font-semibold underline">Try again</button>
            </div>
          ) : pageProducts.length > 0 ? (
            <ProductGrid products={pageProducts} columns={3} />
          ) : (
            <div className="space-y-2 rounded-xl border border-gray-200 bg-white p-10 text-center">
              <p className="text-sm font-bold text-gray-800">
                {products.length === 0 ? 'No products have been added yet.' : 'No products match your filters.'}
              </p>
              {products.length > 0 && (
                <button type="button" onClick={clearFilters} className="cursor-pointer text-xs font-semibold text-primary hover:underline">
                  Reset filters
                </button>
              )}
            </div>
          )}

          {visibleProducts.length > productsPerPage && (
            <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} />
          )}
        </section>
      </div>
    </MarketplacePage>
  );
}

export default Shop;
