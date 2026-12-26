import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Camera, Search } from 'lucide-react';
import { useDemoData } from '../../../contexts/data/DemoDataContext';
import { useImageSearch } from '../../../contexts/manal/imageSearchContext';
import { CategoryPills, MarketplacePage, ProductGrid, StoreGrid } from '../../../components/zahid/common/ZahidCommon';
import { fetchBackendStores } from '../../../services/zahid/storeService';
import { useAuthUser } from '../../../services/zahid/useAuthUser';
import type { Store } from '../../../types/zahid';
import heroBg from '../../../assets/backgrounds/hero-bg.webp';
import sellerBg from '../../../assets/backgrounds/seller-cta-bg.webp';

function Home() {
  const { products: demoProducts, stores: demoStores } = useDemoData();
  const { openModal } = useImageSearch();
  const { isDemo } = useAuthUser();
  const navigate = useNavigate();

  const [backendStores, setBackendStores] = useState<Store[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Everything');

  useEffect(() => {
    if (isDemo) return;
    let active = true;
    fetchBackendStores()
      .then((rows) => {
        if (active) setBackendStores(rows);
      })
      .catch(() => {
        if (active) setBackendStores([]);
      });
    return () => {
      active = false;
    };
  }, [isDemo]);

  const stores = isDemo ? demoStores : backendStores;
  const products = isDemo ? demoProducts : [];
  const categories = ['Everything', ...Array.from(new Set(products.map((product) => product.category)))];
  const searchTerm = search.trim().toLowerCase();

  const mostVisited = [...stores]
    .filter((store) => {
      const matchesCategory = selectedCategory === 'Everything'
        || store.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch = store.name.toLowerCase().includes(searchTerm)
        || store.category.toLowerCase().includes(searchTerm)
        || store.city.toLowerCase().includes(searchTerm);
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 4);

  const filteredProducts = products
    .filter((product) => {
      const matchesCategory = selectedCategory === 'Everything'
        || product.category.toLowerCase() === selectedCategory.toLowerCase();
      const store = stores.find((entry) => entry.id === product.storeId);
      const matchesSearch = product.name.toLowerCase().includes(searchTerm)
        || product.category.toLowerCase().includes(searchTerm)
        || (store?.name.toLowerCase().includes(searchTerm) ?? false);
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => b.stock - a.stock)
    .slice(0, 4);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = search.trim();
    if (query) navigate(`/stores?q=${encodeURIComponent(query)}`);
  }

  return (
    <MarketplacePage>
      <div className="my-6 flex min-h-72 overflow-hidden rounded-xl">
        <div className="flex w-full flex-col justify-center bg-primary-light px-8 py-9 sm:w-1/2">
          <h1 className="max-w-sm text-4xl font-bold text-gray-900">Find your next favorite thing.</h1>
          <p className="my-3 max-w-md text-sm font-medium text-gray-600">
            A better kind of browse. Meet independent stores, thoughtful makers, and the pieces you'll keep close.
          </p>
          <h2 className="text-[0.65rem] font-bold tracking-widest text-primary">
            A MARKETPLACE WITH A LITTLE MORE MEANING{isDemo ? ' · DEMO DATA' : ''}
          </h2>
          <form onSubmit={submitSearch} className="relative mt-5 flex max-w-lg gap-2">
            <label className="relative min-w-0 flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-primary"
                placeholder="Search products and stores"
                aria-label="Search products and stores"
              />
            </label>
            <button type="submit" className="rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark">
              Search
            </button>
            <button
              type="button"
              onClick={openModal}
              aria-label="Search by image with AI"
              title="Search by image with AI"
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 hover:border-primary hover:text-primary"
            >
              <Camera size={17} />
            </button>
          </form>
        </div>
        <div
          aria-hidden="true"
          className="hidden w-1/2 bg-cover bg-center sm:block"
          style={{ backgroundImage: `url(${heroBg})` }}
        />
      </div>

      {isDemo && (
        <section>
          <h2 className="text-2xl font-bold text-gray-900">Browse your way</h2>
          <p className="mt-0.5 text-xs font-medium text-gray-500">A few good places to start.</p>
          <CategoryPills
            categories={categories}
            selectedCategory={selectedCategory}
            onSelect={setSelectedCategory}
          />
        </section>
      )}

      <section className="mt-8">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-gray-900">Most visited stores</h2>
          <Link to="/stores" className="text-xs font-semibold text-primary hover:underline">View all stores</Link>
        </div>
        <p className="mt-0.5 text-xs font-medium text-gray-500">The independent shops shoppers are exploring this month.</p>
        <div className="my-4">
          {mostVisited.length > 0 ? (
            <StoreGrid stores={mostVisited} ranked />
          ) : (
            <p className="rounded-xl bg-white p-6 text-sm text-gray-500">
              {isDemo ? 'No stores match this search.' : 'No stores have been created yet.'}
            </p>
          )}
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-gray-900">Good things, right now</h2>
          <Link to={selectedCategory === 'Everything' ? '/shop' : `/shop?category=${encodeURIComponent(selectedCategory)}`} className="text-xs font-semibold text-primary hover:underline">
            View all products
          </Link>
        </div>
        <p className="mt-0.5 text-xs font-medium text-gray-500">Fresh from independent stores.</p>
        <div className="my-4">
          {filteredProducts.length > 0 ? (
            <ProductGrid products={filteredProducts} />
          ) : (
            <p className="rounded-xl bg-white p-6 text-sm text-gray-500">
              {isDemo ? 'No products match this search.' : 'Products will appear here once Oussama’s products backend is connected.'}
            </p>
          )}
        </div>
      </section>

      <section
        className="relative mt-10 rounded-2xl p-6"
        style={{ backgroundImage: `url(${sellerBg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <h2 className="mb-2 text-xs font-bold tracking-widest text-blue-200">FOR MAKERS AND SHOPS</h2>
        <h3 className="text-xl font-bold text-white">Have something good to share?</h3>
        <p className="mt-1 text-xs font-medium text-blue-200">Open your own store on Nexora and reach shoppers who love independent work.</p>
        <Link to="/signup?role=seller" className="mt-4 inline-flex rounded-lg bg-white px-4 py-2 text-xs font-bold text-primary hover:bg-blue-50">
          Start selling
        </Link>
      </section>
    </MarketplacePage>
  );
}

export default Home;
