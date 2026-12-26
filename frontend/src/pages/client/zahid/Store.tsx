import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDemoData } from '../../../contexts/data/DemoDataContext';
import { CategoryPills, MarketplacePage, Pagination, ProductGrid } from '../../../components/zahid/common/ZahidCommon';
import { StoreLayout } from '../../../components/zahid/stores/ZahidStore';
import { fetchBackendStore } from '../../../services/zahid/storeService';
import { useAuthUser } from '../../../services/zahid/useAuthUser';
import type { Store, StoreTab } from '../../../types/zahid';

const tabs: StoreTab[] = ['Products', 'About', 'Shipping'];
const productsPerPage = 8;

function StorePage() {
  const { products: demoProducts, stores: demoStores } = useDemoData();
  const { isDemo } = useAuthUser();
  const { storeId } = useParams<{ storeId: string }>();

  const [backendStoreState, setBackendStoreState] = useState<{ storeId: string; store: Store | null } | null>(null);

  const [activeTab, setActiveTab] = useState<StoreTab>('Products');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (isDemo || !storeId) return;
    let active = true;
    fetchBackendStore(storeId)
      .then((found) => {
        if (active) setBackendStoreState({ storeId, store: found });
      })
      .catch(() => {
        if (active) setBackendStoreState({ storeId, store: null });
      });
    return () => {
      active = false;
    };
  }, [isDemo, storeId]);

  const loadingStore = !isDemo && Boolean(storeId) && backendStoreState?.storeId !== storeId;
  const backendStore = backendStoreState && backendStoreState.storeId === storeId ? backendStoreState.store : null;

  const store = isDemo
    ? (storeId ? demoStores.find((entry) => entry.id === storeId) : demoStores[0])
    : backendStore;

  const storeProducts = isDemo
    ? demoProducts.filter((product) => product.storeId === store?.id)
    : [];

  const categories = ['All', ...Array.from(new Set(storeProducts.map((product) => product.category)))];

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
        <p className="my-12 rounded-xl bg-white p-8 text-center text-sm text-gray-500">
          Store details are not available.{' '}
          <Link to="/stores" className="font-semibold text-primary hover:underline">Browse stores</Link>
        </p>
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
          {isDemo && (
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
              {isDemo ? 'No products in this category.' : 'Products will appear here once Oussama’s products API is connected.'}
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
