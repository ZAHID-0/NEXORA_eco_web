import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useDemoData } from '../../../contexts/data/DemoDataContext';
import { CategoryPills, MarketplacePage, StoreGrid } from '../../../components/zahid/common/ZahidCommon';
import { fetchBackendStores } from '../../../services/manal/storeService';
import { useAuthUser } from '../../../services/zahid/useAuthUser';
import type { Store, StoreSortOption } from '../../../types/zahid';

const sortOptions: StoreSortOption[] = ['visits', 'followers', 'name'];

function Stores() {
  const { stores: demoStores } = useDemoData();
  const { isDemo } = useAuthUser();

  const [backendStores, setBackendStores] = useState<Store[]>([]);
  const [storesLoaded, setStoresLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All stores');
  const [sortBy, setSortBy] = useState<StoreSortOption>('visits');

  useEffect(() => {
    if (isDemo) return;
    let active = true;
    fetchBackendStores()
      .then((rows) => {
        if (active) {
          setBackendStores(rows);
          setLoadError('');
        }
      })
      .catch((error) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Could not load stores.');
      })
      .finally(() => {
        if (active) setStoresLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [isDemo]);

  const loadingStores = !isDemo && !storesLoaded;
  const stores = isDemo ? demoStores : backendStores;
  const categories = ['All stores', ...Array.from(new Set(stores.map((store) => store.category)))];
  const searchTerm = search.trim().toLowerCase();

  const visibleStores = stores
    .filter((store) => {
      const matchesCategory = selectedCategory === 'All stores'
        || store.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch = store.name.toLowerCase().includes(searchTerm)
        || store.city.toLowerCase().includes(searchTerm);
      return matchesCategory && matchesSearch;
    })
    .sort((first, second) => {
      if (sortBy === 'followers') return (second.followers ?? 0) - (first.followers ?? 0);
      if (sortBy === 'name') return first.name.localeCompare(second.name);
      return second.visits - first.visits;
    });

  return (
    <MarketplacePage>
      <header className="my-4">
        <p className="text-sm font-semibold tracking-wider text-primary">
          INDEPENDENT STORES{isDemo ? ' · DEMO DATA' : ''}
        </p>
        <h1 className="my-1 text-4xl font-bold text-gray-800">Every shop, in one place.</h1>
        <p className="text-sm font-semibold text-gray-500">
          Browse independent stores and makers. Showing <strong className="text-gray-800">{visibleStores.length}</strong> of {stores.length} stores.
        </p>
      </header>

      <div className="my-6 flex flex-wrap items-center justify-between gap-4">
        <label className="relative block w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-primary"
            placeholder="Search stores by name or city"
            aria-label="Search stores by name or city"
          />
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
          Sort by
          <select
            value={sortBy}
            onChange={(event) => {
              const option = sortOptions.find((value) => value === event.target.value);
              if (option) setSortBy(option);
            }}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold"
          >
            <option value="visits">Most visited</option>
            <option value="followers">Most followers</option>
            <option value="name">Name A–Z</option>
          </select>
        </label>
      </div>

      {categories.length > 2 && (
        <CategoryPills
          categories={categories}
          selectedCategory={selectedCategory}
          onSelect={setSelectedCategory}
        />
      )}

      {loadError && (
        <p role="alert" className="my-4 rounded-xl bg-rose-50 p-4 text-sm font-medium text-rose-600">
          {loadError}
        </p>
      )}

      {loadingStores ? (
        <p className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          Loading stores...
        </p>
      ) : visibleStores.length > 0 ? (
        <StoreGrid stores={visibleStores} />
      ) : (
        <p className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          {isDemo ? 'No stores match your search.' : 'No stores have been created yet.'}
        </p>
      )}
    </MarketplacePage>
  );
}

export default Stores;
