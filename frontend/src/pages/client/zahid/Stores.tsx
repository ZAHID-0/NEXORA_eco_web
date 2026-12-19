import { useState } from 'react';
import { Search } from 'lucide-react';
import { useDemoData } from '../../../contexts/data/DemoDataContext';
import CategoryPills from '../../../components/zahid/common/CategoryPills';
import MarketplacePage from '../../../components/zahid/common/MarketplacePage';
import StoreGrid from '../../../components/zahid/common/StoreGrid';
import type { StoreSortOption } from '../../../types/zahid';

const sortOptions: StoreSortOption[] = ['visits', 'followers', 'name'];

function Stores() {
  const { stores } = useDemoData();
  const [search, setSearch] = useState('');
  const categories = ['All stores', ...Array.from(new Set(stores.map((store) => store.category)))];
  const [selectedCategory, setSelectedCategory] = useState('All stores');
  const [sortBy, setSortBy] = useState<StoreSortOption>('visits');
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
      if (sortBy === 'followers') return second.followers - first.followers;
      if (sortBy === 'name') return first.name.localeCompare(second.name);
      return second.visits - first.visits;
    });

  return (
    <MarketplacePage>
      <header className="my-4">
        <p className="text-sm font-semibold tracking-wider text-primary">INDEPENDENT STORES</p>
        <h1 className="my-1 text-4xl font-bold text-gray-800">Every shop, in one place.</h1>
        <p className="flex flex-wrap justify-between gap-2 text-sm font-semibold text-gray-500">
          <span>Browse independent stores and makers.</span>
          <span className="font-bold">Showing {visibleStores.length} of {stores.length} stores</span>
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

      <CategoryPills
        categories={categories}
        selectedCategory={selectedCategory}
        onSelect={setSelectedCategory}
      />

      {visibleStores.length > 0
        ? <StoreGrid stores={visibleStores} />
        : <p className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">No stores match your search.</p>}
    </MarketplacePage>
  );
}

export default Stores;
