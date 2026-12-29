import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDemoData } from '../../../contexts/data/DemoDataContext';
import { CategoryPills, MarketplacePage, Pagination, ProductGrid } from '../../../components/zahid/common/ZahidCommon';
import { StoreLayout } from '../../../components/zahid/stores/ZahidStore';
import { fetchBackendStoreProducts } from '../../../services/oussama/productService';
import { fetchBackendStore, fetchBackendStores } from '../../../services/manal/storeService';
import { useAuthUser } from '../../../services/zahid/useAuthUser';
import type { Product, Store, StoreTab } from '../../../types/zahid';

const tabs: StoreTab[] = ['Products', 'About', 'Shipping'];
const productsPerPage = 8;

function StorePage() {
  const { products: demoProducts, stores: demoStores } = useDemoData();
  const { isDemo } = useAuthUser();
  const { storeId } = useParams<{ storeId: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    if (isDemo || storeId) return;
    let active = true;
    fetchBackendStores()
      .then((list) => {
        if (active && list[0]) navigate(`/store/${list[0].id}`, { replace: true });
      })
      .catch(() => {});
    return () => { active = false; };
  }, [isDemo, storeId, navigate]);

  const [backendState, setBackendState] = useState<{
    storeId: string;
    store: Store | null;
    products: Product[];
    error?: string;
  } | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  const [activeTab, setActiveTab] = useState<StoreTab>('Products');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (isDemo || !storeId) return;
    let active = true;
    Promise.all([fetchBackendStore(storeId), fetchBackendStoreProducts(storeId)])
      .then(([foundStore, foundProducts]) => {
        if (active) setBackendState({ storeId, store: foundStore, products: foundProducts });
      })
      .catch((error: unknown) => {
        if (active) setBackendState({
          storeId,
          store: null,
          products: [],
          error: error instanceof Error ? error.message : 'Store details could not be loaded.',
        });
      });
    return () => { active = false; };
  }, [isDemo, storeId, loadAttempt]);

  const loadingStore = !isDemo && Boolean(storeId) && backendState?.storeId !== storeId;
  const store = isDemo
    ? (storeId ? demoStores.find((entry) => entry.id === storeId) : demoStores[0])
    : (backendState && backendState.storeId === storeId ? backendState.store : null);

  const storeProducts = isDemo
    ? demoProducts.filter((product) => product.storeId === store?.id)
    : (backendState && backendState.storeId === storeId ? backendState.products : []);

  const categories = ['All', ...Array.from(new Set(storeProducts.map((product) => product.category).filter(Boolean)))];

  const filteredProducts = storeProducts.filter(
    (product) => selectedCategory === 'All' || product.category.toLowerCase() === selectedCategory.toLowerCase(),
  );
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / productsPerPage));
  const currentPage = Math.min(page, totalPages);
  const pageProducts = filteredProducts.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage,
  );

  function selectCategory(category: string) {
    setSelectedCategory(category);
    setPage(1);
  }

  if (loadingStore) {
    return (
      <MarketplacePage>
        <p className="my-12 rounded-xl bg-white p-8 text-center text-sm text-gray-500">
          Loading store...
        </p>
      </MarketplacePage>
    );
  }

  if (!store) {
    return (
      <MarketplacePage>
        <div role={backendState?.error ? 'alert' : undefined} className="my-12 rounded-xl bg-white p-8 text-center text-sm text-gray-500">
          <p>{backendState?.error ?? 'Store details are not available.'}</p>
          {backendState?.error && (
            <button type="button" onClick={() => setLoadAttempt((attempt) => attempt + 1)} className="mt-3 font-semibold text-primary underline">
              Try again
            </button>
          )}
          <p className="mt-3">
            <Link to="/stores" className="font-semibold text-primary hover:underline">Browse stores</Link>
          </p>
        </div>
      </MarketplacePage>
    );
  }

  return (
    <MarketplacePage>
      <p className="my-4 text-sm text-gray-500">
        <Link to="/" className="hover:text-primary">Home</Link> /{' '}
        <Link to="/stores" className="hover:text-primary">Stores</Link> /{' '}
        <span className="font-semibold text-gray-800">{store.name}</span>
      </p>
      <StoreLayout store={store} />

      <nav aria-label="Store details" className="mb-6 mt-8 flex gap-2 border-b border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            aria-pressed={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={`rounded-t-lg px-4 py-2 text-sm font-semibold ${
              activeTab === tab
                ? 'border border-b-0 border-gray-200 bg-white text-primary'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </nav>

      {activeTab === 'Products' && (
        <section>
          {categories.length > 2 && (
            <CategoryPills
              categories={categories}
              selectedCategory={selectedCategory}
              onSelect={selectCategory}
            />
          )}
          {pageProducts.length > 0 ? (
            <ProductGrid products={pageProducts} />
          ) : (
            <p className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
              No products in this store yet.
            </p>
          )}
          {filteredProducts.length > productsPerPage && (
            <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} />
          )}
        </section>
      )}

      {activeTab === 'About' && (
        <section className="space-y-3 rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-bold text-gray-800">About {store.name}</h2>
          <p className="text-sm text-gray-600">{store.description}</p>
          <p className="text-xs font-semibold text-gray-500">Location: {store.city} · Category: {store.category}</p>
        </section>
      )}

      {activeTab === 'Shipping' && (
        <section className="space-y-3 rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-bold text-gray-800">Shipping &amp; Returns</h2>
          <p className="text-sm text-gray-600">{store.shipping ?? 'Shipping information will be provided by the store.'}</p>
        </section>
      )}
    </MarketplacePage>
  );
}

export default StorePage;
