import { useState } from 'react'
import { Heart } from 'lucide-react';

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
  createdAt?: string;
};

type Props = {
  product: Product;
}

function ProductCard({ product }: Props) {
  const [liked, setLiked] = useState<boolean>(false);

  return (
    <div className='bg-white rounded-lg overflow-hidden relative'>
      <img src={product.image} alt={product.name} className='h-32 w-full object-cover' />
      <div className='px-4 pt-5 pb-3'>
        <button onClick={() => setLiked(!liked)} className='absolute top-3 right-4 bg-white rounded-full p-2 cursor-pointer'>
          <Heart size={18} className={liked ? 'fill-red-500 text-red-500' : 'text-gray-400'} />
        </button>
        <div>
          <div>
            <p className='text-[.8rem] tracking-tighter font-semibold'>{product.category}</p>
            <h3 className='font-bold text-gray-800 tracking-tight'>{product.name}</h3>
          </div>
          <div className='flex text-[.8rem] tracking-tighter font-bold mt-2 gap-10'>
            <p className='flex items-center gap-1'>{product.price} Mad</p>
            {product.oldPrice && <p className='line-through text-gray-400'>{product.oldPrice} Mad</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductCard
