import { useState } from 'react'
import { MoveRight, Search } from 'lucide-react'
import ClientHeader from '../../../layouts/ClientHeader'
import storesData from "../../../data/zahid/stores.json"
import productsData from "../../../data/zahid/products.json"
import StoreCard from '../../../components/zahid/StoreCard'
import type { Store } from "../../../components/zahid/StoreCard"
import ProductCard from '../../../components/zahid/ProductCard'
import type { Product } from "../../../components/zahid/ProductCard"
import Footer from '../../../layouts/Footer'
import heroBg from '../../../assets/backgrounds/hero-bg.webp'
import sellerBg from '../../../assets/backgrounds/seller-cta-bg.webp'

function Home() {
  const stores = storesData as Store[];
  const products = productsData as Product[];

  const [search, setSearch] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Everything');

  const categories = ['Everything', 'Home', 'Fashion', 'Sports', 'Beauty', 'Tech'];

  const mostVisited = [...stores]
    .filter((store) =>
        (selectedCategory === 'Everything' || store.category.toLowerCase() === selectedCategory.toLowerCase()) &&
        (store.name.toLowerCase().includes(search.toLowerCase()) || store.category.toLowerCase().includes(search.toLowerCase())))
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 4);

  const filteredProducts = [...products]
    .filter((product) => 
      (selectedCategory === 'Everything' || product.category.toLowerCase() === selectedCategory.toLowerCase()) &&
      (product.name.toLowerCase().includes(search.toLowerCase()) || product.category.toLowerCase().includes(search.toLowerCase()))
    ) .sort((a, b) => b.stock - a.stock) .slice(0, 4);

  return (
    <div className='min-h-screen w-full flex flex-col bg-background'>
      <ClientHeader />
      <main className='px-20 mb-18'>
        <div className='flex my-6 w-full rounded-xl overflow-hidden'>
          <div className='bg-primary-light w-1/2 px-8 py-9'>
            <h4 className='text-[0.65rem] font-bold text-primary tracking-widest'>A MARKETPLACE WITH A LITTLE MORE MEANING</h4>
            <div className='w-full max-w-3xs my-3 space-y-3'>
              <h1 className='text-4xl text-gray-900 font-bold'>Find your next favorite thing.</h1>
              <p className='text-xs text-gray-600 font-medium'>A better kind of browse. Meet independent stores, thoughtful makers, and the pieces you'll keep close.</p>
            </div>
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <div className="relative max-w-lg w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={13} />
                <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className='bg-gray-100 text-xs w-full h-10 pl-10 pr-20 rounded-lg border outline-none border-gray-200 focus:border-primary focus:border' placeholder='Search products, stores and more' />
                <button className="absolute right-3 top-1/5 bg-primary text-xs text-white px-3 h-6 rounded-lg hover:bg-blue-700 shrink-0 cursor-pointer">Search</button>
              </div>
            </div>
          </div>
          <div className='w-1/2' style={{ backgroundImage: `url(${heroBg})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
        </div>

        <div>
          <h2 className='text-gray-900 font-bold text-2xl'>Browse your way</h2>
          <p className='text-xs text-gray-500 font-medium mt-0.5'>A few good places to start.</p>
          <ul className="flex gap-x-4 font-semibold text-sm my-2">
            {categories.map((cat) => (
              <li key={cat} onClick={() => setSelectedCategory(cat)} className={`hover:text-primary hover:cursor-pointer px-4 py-2 bg-white rounded-full border-2 ${selectedCategory === cat ? 'border-primary text-primary' : 'border-gray-200'}`}>{cat}</li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className='text-gray-900 font-bold text-2xl'>Most visited stores</h2>
          <p className='text-xs text-gray-500 font-medium mt-0.5'>The independent shops shoppers are exploring this month.</p>
          <div className='grid grid-cols-4 gap-5 my-4'>
            {mostVisited.map((store, index) => (<StoreCard key={store.id} store={store} rank={index + 1} />))}
          </div>
        </div>

        <div>
          <h2 className='text-gray-900 font-bold text-2xl'>Good things, right now</h2>
          <p className='text-xs text-gray-500 font-medium mt-0.5'>Fresh from independent stores.</p>
          <div className='grid grid-cols-4 gap-5 my-4'>
            {filteredProducts.map((product) => (<ProductCard key={product.id} product={product} />))}
          </div>
        </div>

        <div className='rounded-2xl p-6 relative mt-10' style={{ backgroundImage: `url(${sellerBg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
          <h4 className='font-bold text-xs tracking-widest text-blue-200 mb-2'>FOR MAKERS AND SHOPS</h4>
          <h2 className='text-white font-bold text-xl'>Have something good to share ?</h2>
          <p className='text-xs font-medium text-blue-200 mt-1'>Open your own store on Nexora and reach shoppers who love independent work.</p>
          <button className='flex absolute top-1/3 right-10 bg-white rounded-lg text-xs font-bold p-2 gap-2 cursor-pointer'>Open your store <MoveRight size={15} /></button>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default Home
