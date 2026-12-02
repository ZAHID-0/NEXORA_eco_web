import { useState } from 'react'
import ClientHeader from '../../../layouts/ClientHeader'
import Footer from '../../../layouts/Footer'
import storesData from "../../../data/zahid/stores.json"
import productsData from "../../../data/zahid/products.json"
import type { Store as StoreType } from "../../../components/zahid/StoreCard"
import type { Product } from '../../../components/zahid/ProductCard'
import StoreLayout from '../../../components/zahid/StoreLayout'
import ProductCard from '../../../components/zahid/ProductCard'

function Store() {
  const stores = storesData as StoreType[];
  const products = productsData as Product[];
  const store = stores[0];

  const [activeTab, setActiveTab] = useState<string>('Products');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [page, setPage] = useState<number>(1);

  const categories = ['All', 'Home', 'Fashion', 'Tech', 'Beauty', 'Shoes'];
  const perPage = 8;

  const filteredProducts = products.filter((product) => selectedCategory === 'All' || product.category.toLowerCase() === selectedCategory.toLowerCase());
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / perPage));
  const shownProducts = filteredProducts.slice((page - 1) * perPage, page * perPage);

  return (
    <div className='min-h-screen w-full flex flex-col bg-background'>
      <ClientHeader />
      <main className='px-20 mb-18 flex-1'>
        <p className='my-4 text-sm text-gray-500'>Home / Stores / <span className='font-semibold text-gray-800'>{store.name}</span></p>
        <StoreLayout store={store} />

        <div className='flex gap-2 border-b border-gray-200 mt-8 mb-6'>
          {['Products', 'About', 'Shipping'].map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 text-sm font-semibold cursor-pointer ${activeTab === tab ? 'text-primary bg-white rounded-t-lg border border-b-0 border-gray-200' : 'text-gray-500 hover:text-gray-800'}`}>{tab}</button>
          ))}
        </div>

        {activeTab === 'Products' && (
          <>
            <ul className="flex flex-wrap gap-3 font-semibold text-sm items-center my-6">
              {categories.map((cat) => (
                <li key={cat} onClick={() => { setSelectedCategory(cat); setPage(1); }} className={`hover:text-primary hover:cursor-pointer px-4 py-2 bg-white rounded-full border-2 ${selectedCategory === cat ? 'text-primary border-primary' : 'border-gray-200'}`}>{cat}</li>
              ))}
            </ul>

            <div className='grid grid-cols-4 gap-5 my-4'>
              {shownProducts.map((product) => (<ProductCard key={product.id} product={product} />))}
            </div>

            <div className='flex items-center justify-center gap-2 mt-10'>
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} className='px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg text-gray-600 hover:border-primary cursor-pointer'>Previous</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                <button key={num} onClick={() => setPage(num)} className={`w-8 h-8 text-xs rounded-lg cursor-pointer ${page === num ? 'font-bold bg-primary text-white' : 'font-semibold bg-white border border-gray-200 text-gray-700 hover:border-primary'}`}>{num}</button>
              ))}
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className='px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg text-gray-600 hover:border-primary cursor-pointer'>Next</button>
            </div>
          </>
        )}

        {activeTab === 'About' && (
          <div className='bg-white rounded-xl border border-gray-200 p-6 space-y-3'>
            <h3 className='text-lg font-bold text-gray-800'>About {store.name}</h3>
            <p className='text-sm text-gray-600'>{store.description}</p>
            <p className='text-xs font-semibold text-gray-500'>Location: {store.city} · Category: {store.category}</p>
          </div>
        )}

        {activeTab === 'Shipping' && (
          <div className='bg-white rounded-xl border border-gray-200 p-6 space-y-3'>
            <h3 className='text-lg font-bold text-gray-800'>Shipping &amp; Returns</h3>
            <p className='text-sm text-gray-600'>{store.shipping ?? 'Ships in 2-4 business days across Morocco.'}</p>
            <p className='text-xs font-semibold text-gray-500'>Orders are packed directly by {store.name} in {store.city}.</p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}

export default Store
