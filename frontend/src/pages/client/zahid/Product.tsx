import { useState } from 'react'
import { Check, Heart, MoveRight, ShoppingBag, Truck } from 'lucide-react'
import ClientHeader from '../../../layouts/ClientHeader'
import Footer from '../../../layouts/Footer'
import productsData from "../../../data/zahid/products.json"
import storesData from "../../../data/zahid/stores.json"
import ProductCard from '../../../components/zahid/ProductCard'
import type { Product as ProductType } from '../../../components/zahid/ProductCard'
import type { Store } from '../../../components/zahid/StoreCard'

function Product() {
  const products = productsData as ProductType[];
  const stores = storesData as Store[];
  const product = products[0];
  const store = stores.find((s) => s.id === product.storeId) ?? stores[0];
  const moreFromStore = products.filter((p) => p.id !== product.id).slice(0, 4);
  const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : null;

  const [selectedThumb, setSelectedThumb] = useState<number>(0);
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0] ?? '');
  const [quantity, setQuantity] = useState<number>(1);
  const [liked, setLiked] = useState<boolean>(false);
  const [added, setAdded] = useState<boolean>(false);

  const handleAddToBag = () => {
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className='min-h-screen w-full flex flex-col bg-background'>
      <ClientHeader />
      <main className='px-20 mb-18 flex-1'>
        <p className='my-4 text-sm text-gray-500'>Home / {product.category} / <span className='font-semibold text-gray-800'>{product.name}</span></p>

        <div className='grid grid-cols-2 gap-10 my-6 items-start'>
          <div>
            <div className='bg-white rounded-2xl overflow-hidden border border-gray-200 aspect-square'>
              <img src={product.image} alt={product.name} className='w-full h-full object-cover' />
            </div>

            <div className='flex gap-3 mt-4'>
              {[0, 1, 2].map((index) => (
                <div key={index} onClick={() => setSelectedThumb(index)} className={`w-20 h-20 rounded-xl overflow-hidden bg-white cursor-pointer ${selectedThumb === index ? 'border-2 border-primary' : 'border border-gray-200'}`}>
                  <img src={product.image} alt={product.name} className='w-full h-full object-cover' />
                </div>
              ))}
            </div>
          </div>

          <div className='space-y-5'>
            <div>
              <p className='text-xs font-bold text-primary tracking-widest uppercase'>{product.category} · {store.name}</p>
              <h1 className='text-3xl font-bold text-gray-900 mt-1'>{product.name}</h1>
            </div>

            <div className='flex items-center gap-3'>
              <span className='text-2xl font-bold text-gray-900'>{product.price} Mad</span>
              {product.oldPrice && <span className='text-sm line-through text-gray-400 font-semibold'>{product.oldPrice} Mad</span>}
              {discount && <span className='bg-green-100 text-green-700 text-xs font-bold px-2.5 py-0.5 rounded-full'>Save {discount}%</span>}
            </div>

            <p className='text-sm text-gray-600 leading-relaxed'>{product.description}</p>

            {product.colors.length > 0 && (
              <div>
                <p className='text-xs font-bold text-gray-800 mb-2'>Color: <span className='font-semibold text-gray-500'>{selectedColor}</span></p>
                <div className='flex items-center gap-3'>
                  {product.colors.map((color) => (
                    <span key={color} title={color} onClick={() => setSelectedColor(color)} className={`w-7 h-7 rounded-full border border-gray-300 cursor-pointer ${selectedColor === color ? 'ring-2 ring-primary ring-offset-2' : ''}`} style={{ backgroundColor: color.toLowerCase() }} />
                  ))}
                </div>
              </div>
            )}

            <p className='flex items-center gap-2 text-xs font-semibold text-green-700'>
              <span className='w-2 h-2 rounded-full bg-green-600 inline-block' />
              {product.stock > 0 ? `In stock (${product.stock}) · ships in 1-2 business days` : 'Out of stock'}
            </p>

            <div className='flex items-center gap-3'>
              <div className='flex items-center bg-white border border-gray-200 rounded-lg h-11'>
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className='px-3 text-gray-600 font-bold hover:text-gray-900 cursor-pointer'>-</button>
                <span className='px-4 text-sm font-bold text-gray-800'>{quantity}</span>
                <button onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))} className='px-3 text-gray-600 font-bold hover:text-gray-900 cursor-pointer'>+</button>
              </div>

              <button onClick={handleAddToBag} className={`flex-1 text-white font-bold text-sm h-11 rounded-lg flex items-center justify-center gap-2 cursor-pointer ${added ? 'bg-green-600' : 'bg-primary hover:bg-primary-dark'}`}>
                <ShoppingBag size={16} /> {added ? 'Added to bag!' : `Add to bag · ${product.price * quantity} Mad`}
              </button>

              <button onClick={() => setLiked(!liked)} className='w-11 h-11 bg-white border border-gray-200 rounded-lg flex items-center justify-center text-gray-600 hover:text-red-500 cursor-pointer'>
                <Heart size={18} className={liked ? 'fill-red-500 text-red-500' : ''} />
              </button>
            </div>

            <div className='space-y-2 pt-2 text-xs font-semibold text-gray-600'>
              <p className='flex items-center gap-2'><Truck size={15} className='text-gray-400' /> Free delivery over 300 Mad · arrives in 3-5 days</p>
              <p className='flex items-center gap-2'><Check size={15} className='text-gray-400' /> Protected by Nexora buyer support</p>
            </div>

            <div className='bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <img src={store.logo} alt={store.name} className='w-11 h-11 rounded-lg object-cover border border-gray-100' />
                <div>
                  <h4 className='text-sm font-bold text-gray-900'>Sold by {store.name}</h4>
                  <p className='text-xs text-gray-500 font-medium'>Independent shop · {store.city}</p>
                </div>
              </div>
              <span className='text-xs font-bold text-primary flex items-center gap-1 cursor-pointer hover:underline'>Visit store <MoveRight size={14} /></span>
            </div>
          </div>
        </div>

        <div className='mt-14'>
          <div className='flex items-center justify-between mb-4'>
            <h2 className='text-gray-800 font-bold text-xl'>More from {store.name}</h2>
            <span className='text-xs font-bold text-primary flex items-center gap-1 cursor-pointer hover:underline'>Visit store <MoveRight size={14} /></span>
          </div>
          <div className='grid grid-cols-4 gap-5'>
            {moreFromStore.map((item) => (<ProductCard key={item.id} product={item} />))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default Product
