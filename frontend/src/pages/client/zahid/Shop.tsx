import { useState } from 'react'
import { Filter } from 'lucide-react'
import ClientHeader from '../../../layouts/ClientHeader'
import Footer from '../../../layouts/Footer'
import storesData from "../../../data/zahid/stores.json"
import productsData from "../../../data/zahid/products.json"
import type { Store } from "../../../components/zahid/StoreCard"
import ProductCard from '../../../components/zahid/ProductCard'
import type { Product } from '../../../components/zahid/ProductCard'

function Shop() {
  const products = productsData as Product[];
  const stores = storesData as Store[];

  const [selectedCategory, setSelectedCategory] = useState<string>('All products');
  const [maxPrice, setMaxPrice] = useState<number>(200);
  const [selectedStores, setSelectedStores] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>('recommended');
  const [page, setPage] = useState<number>(1);

  const categories = ['All products', 'Home', 'Fashion', 'Beauty', 'Tech', 'Sports'];
  const perPage = 9;

  const toggleStore = (storeId: string) => {
    setPage(1);
    setSelectedStores((prev) => prev.includes(storeId) ? prev.filter((id) => id !== storeId) : [...prev, storeId]);
  };

  const clearFilters = () => {
    setSelectedCategory('All products');
    setMaxPrice(200);
    setSelectedStores([]);
    setInStockOnly(false);
    setSortBy('recommended');
    setPage(1);
  };

  const filteredProducts = products
    .filter((product) => {
      const matchCategory = selectedCategory === 'All products' || product.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchPrice = product.price <= maxPrice;
      const matchStore = selectedStores.length === 0 || selectedStores.includes(product.storeId);
      const matchStock = !inStockOnly || product.stock > 0;
      return matchCategory && matchPrice && matchStore && matchStock;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'newest') return (b.createdAt ?? '').localeCompare(a.createdAt ?? '');
      return 0;
    });

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / perPage));
  const shownProducts = filteredProducts.slice((page - 1) * perPage, page * perPage);

  return (
    <div className='min-h-screen w-full flex flex-col bg-background'>
      <ClientHeader />
      <main className='px-20 mb-18 flex-1'>
        <p className='my-4 text-sm text-gray-500'>Home / <span className='font-semibold text-gray-800'>Shop all</span></p>

        <div className='my-4'>
          <h6 className='text-primary font-semibold text-xs tracking-widest uppercase'>THE NEXORA EDIT</h6>
          <h2 className='text-gray-800 font-bold text-4xl my-1'>Good things, all in one place.</h2>
          <p className='text-sm font-semibold flex justify-between items-center text-gray-500'>
            <span>Discover thoughtful products from independent stores and makers.</span>
            <span className='font-bold text-gray-700'>Showing {shownProducts.length} of {filteredProducts.length} products</span>
          </p>
        </div>

        <ul className="flex flex-wrap gap-3 font-semibold text-sm items-center my-6">
          {categories.map((cat) => (
            <li key={cat} onClick={() => { setSelectedCategory(cat); setPage(1); }} className={`hover:text-primary hover:cursor-pointer px-4 py-2 bg-white rounded-full border-2 ${selectedCategory === cat ? 'text-primary border-primary' : 'border-gray-200'}`}>{cat}</li>
          ))}
        </ul>

        <div className='flex gap-6 items-start my-6'>
          <aside className='w-60 shrink-0 bg-white rounded-xl border border-gray-200 p-5 space-y-5'>
            <div className='flex items-center justify-between pb-3 border-b border-gray-100'>
              <h3 className='flex items-center gap-2 font-bold text-gray-800 text-sm'><Filter size={15} /> Filters</h3>
              <button onClick={clearFilters} className='text-xs font-semibold text-primary hover:underline cursor-pointer'>Clear all</button>
            </div>

            <div className='space-y-2 pb-4 border-b border-gray-100'>
              <h4 className='font-bold text-gray-800 text-xs'>Price range</h4>
              <div className='flex justify-between text-xs font-semibold text-gray-500'>
                <span>0 Mad</span>
                <span>{maxPrice} Mad</span>
              </div>
              <input type="range" min={0} max={200} value={maxPrice} onChange={(e) => { setMaxPrice(Number(e.target.value)); setPage(1); }} className='w-full accent-primary cursor-pointer' />
            </div>

            <div className='space-y-2.5 pb-4 border-b border-gray-100'>
              <h4 className='font-bold text-gray-800 text-xs'>Store</h4>
              <div className='space-y-2'>
                {stores.slice(0, 4).map((store) => (
                  <label key={store.id} className='flex items-center gap-2 text-xs font-semibold text-gray-600 cursor-pointer'>
                    <input type="checkbox" checked={selectedStores.includes(store.id)} onChange={() => toggleStore(store.id)} className='rounded border-gray-300 accent-primary' />
                    <span>{store.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className='flex items-center justify-between'>
              <span className='text-xs font-bold text-gray-800'>In stock only</span>
              <input type="checkbox" checked={inStockOnly} onChange={(e) => { setInStockOnly(e.target.checked); setPage(1); }} className='rounded border-gray-300 accent-primary cursor-pointer' />
            </div>
          </aside>

          <div className='flex-1 min-w-0'>
            <div className='flex items-center justify-between mb-4'>
              <div>
                <h3 className='font-bold text-gray-800 text-base'>{selectedCategory}</h3>
                <p className='text-xs font-semibold text-gray-500'>Curated by people, made to keep.</p>
              </div>
              <div className='flex items-center gap-2'>
                <label htmlFor="sort-shop" className='text-xs font-semibold text-gray-500'>Sort by</label>
                <select id="sort-shop" value={sortBy} onChange={(e) => setSortBy(e.target.value)} className='bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-gray-700 outline-none'>
                  <option value="recommended">Recommended</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="newest">Newest</option>
                </select>
              </div>
            </div>

            {shownProducts.length === 0 ? (
              <div className='bg-white rounded-xl border border-gray-200 p-10 text-center space-y-2'>
                <p className='text-sm font-bold text-gray-800'>No products match your filters</p>
                <button onClick={clearFilters} className='text-xs font-semibold text-primary hover:underline cursor-pointer'>Reset filters</button>
              </div>
            ) : (
              <div className='grid grid-cols-3 gap-5'>
                {shownProducts.map((product) => (<ProductCard key={product.id} product={product} />))}
              </div>
            )}

            <div className='flex items-center justify-center gap-2 mt-10'>
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} className='px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg text-gray-600 hover:border-primary cursor-pointer'>Previous</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                <button key={num} onClick={() => setPage(num)} className={`w-8 h-8 text-xs rounded-lg cursor-pointer ${page === num ? 'font-bold bg-primary text-white' : 'font-semibold bg-white border border-gray-200 text-gray-700 hover:border-primary'}`}>{num}</button>
              ))}
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className='px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg text-gray-600 hover:border-primary cursor-pointer'>Next</button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default Shop
