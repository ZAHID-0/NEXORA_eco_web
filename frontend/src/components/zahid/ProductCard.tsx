import { useState } from 'react'
import { Heart } from 'lucide-react';
import productPlaceholder from '../../assets/placeholders/product.svg';

export type Product = {
  id: string;
  storeId: string;
  name: string;
  category: string;
  price: number;
  oldPrice: number | null;
  colors: string[];
  stock: number;
  image: string;
  description: string;
  label?: string | null;
  createdAt?: string;
};

const badgeColors: Record<string, string> = {
  'Bestseller': 'bg-blue-100 text-blue-700',
  'New': 'bg-green-100 text-green-700',
  'Almost gone': 'bg-orange-100 text-orange-700',
  'Clean beauty': 'bg-pink-100 text-pink-700',
  'Small batch': 'bg-purple-100 text-purple-700',
  'Member favorite': 'bg-yellow-100 text-yellow-700',
};

type Props = {
  product: Product;
}

function ProductCard({ product }: Props) {
  const [liked, setLiked] = useState<boolean>(false);

  return (
    <div className='bg-white rounded-lg overflow-hidden relative'>
      <div className='relative'>
        <img src={product.image} alt={product.name} className='h-32 w-full object-cover' onError={(e) => { e.currentTarget.src = productPlaceholder; }} />
        {product.label && <span className={`absolute top-3 left-3 text-[0.6rem] font-bold px-2 py-0.5 rounded-full ${badgeColors[product.label] ?? 'bg-gray-100 text-gray-600'}`}>{product.label}</span>}
      </div>
      <div className='px-4 pt-5 pb-3'>
        <button onClick={() => setLiked(!liked)} className='absolute top-3 right-4 bg-white rounded-full p-2 cursor-pointer'>
          <Heart size={18} className={liked ? 'fill-red-500 text-red-500' : 'text-gray-400'} />
        </button>
        <div>
          <div>
            <p className='text-xs text-gray-400 font-semibold tracking-tight'>{product.category}</p>
            <h3 className='font-bold text-gray-900 text-sm tracking-tight mt-0.5'>{product.name}</h3>
          </div>
          <div className='flex items-center text-sm font-bold mt-2 gap-3'>
            <p className='text-gray-900'>{product.price} Mad</p>
            {product.oldPrice && <p className='line-through text-gray-400 font-medium text-xs'>{product.oldPrice} Mad</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductCard
