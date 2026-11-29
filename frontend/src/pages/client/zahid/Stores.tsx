import { useState } from 'react'
import ClientHeader from '../../../layouts/ClientHeader'
import { Search } from 'lucide-react'
import type { Store } from "../../../components/zahid/StoreCard"
import StoreCard from '../../../components/zahid/StoreCard'
import storesData from "../../../data/zahid/stores.json"
import Footer from '../../../layouts/Footer'

function Stores() {
  const stores = storesData as Store[];
  const [search, setSearch] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All stores');
  const [sortBy, setSortBy] = useState<string>('visits');

  const categories = ['All stores', 'Home', 'Fashion', 'Sports', 'Beauty', 'Tech', 'Shoes'];

  const filteredStores = stores
    .filter((store) => {
      const matchCategory = selectedCategory === 'All stores' || store.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchSearch = store.name.toLowerCase().includes(search.toLowerCase()) || store.city.toLowerCase().includes(search.toLowerCase());
      return matchCategory && matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'followers') return b.followers - a.followers;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return b.visits - a.visits;
    });

  return (
    <div className='min-h-screen w-full flex flex-col bg-background'>
      <ClientHeader />
      <main className='px-20 mb-18 flex-1'>
        <p className='my-4 text-sm'>Home / <span className='font-semibold text-gray-800'>Stores</span></p>
        <div className='my-4'>
          <h6 className='text-primary font-semibold text-sm tracking-wider'>INDEPENDENT STORES</h6>
          <h2 className='text-gray-800 font-bold text-4xl my-1'>Every shop, in one place.</h2>
          <p className='text-sm font-semibold flex justify-between'>
            <span>Browse independent stores and makers. Open a shop to see everything it sells.</span>
            <span className='font-bold'>Showing {filteredStores.length} of {stores.length} stores</span>
          </p>
        </div>

        <div className="w-full flex justify-between my-6">
          <div className='relative flex-1 max-w-sm'>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={13} />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className='bg-white text-[.6rem] w-full h-8 pl-10 pr-4 rounded-lg border outline-none border-gray-200 focus:border-primary focus:border' placeholder='Search stores by name or city' />
          </div>
          <div className='flex items-center gap-2'>
            <label htmlFor="Sort" className='text-sm font-semibold'>Sort by:</label>
            <select id="Sort" value={sortBy} onChange={(e) => setSortBy(e.target.value)} className='bg-white border-2 border-gray-300 rounded-lg px-2 py-1 text-xs font-semibold'>
              <option value="visits">Most visited</option>
              <option value="followers">Most followers</option>
              <option value="name">Name A-Z</option>
            </select>
          </div>
        </div>

        <ul className="flex flex-wrap gap-3 font-semibold text-sm items-center my-6">
          {categories.map((cat) => (
            <li key={cat} onClick={() => setSelectedCategory(cat)} className={`hover:text-primary hover:cursor-pointer px-4 py-2 bg-white rounded-full border-2 ${selectedCategory === cat ? 'border-primary text-primary' : 'border-gray-200'}`}>{cat}</li>
          ))}
        </ul>

        <div className='grid grid-cols-4 gap-5 my-4'>
          {filteredStores.map((store) => (<StoreCard key={store.id} store={store} />))}
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default Stores
