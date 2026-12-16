import React from 'react'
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
};

type Props = {
    product : Product;
}

function ProductCard({product} : Props) {
    

  return (
    <div className='bg-white rounded-lg overflow-hidden relative'>
      <img src={product.image} alt="image" className='h-32 w-full' />
      <div className=' px-4 pt-5 pb-3'>
        <button className='absolute top-3 right-4 bg-white rounded-full p-2'>
            <Heart size={18} className='fill-red-500 text-red-500' />
        </button>
        <div className=''>
            <div>
                <p className='text-[.8rem] tracking-tighter font-semibold '>{product.category}</p>
                <h3 className='font-bold text-gray-800 tracking-tight'>{product.name}</h3>
            </div>
                <div className='flex text-[.8rem] tracking-tighter font-bold mt-2 gap-10'>
                <p className='flex items-center gap-1'>{product.price} Mad</p>
                <p className='line-through'>{product.oldPrice} Mad</p>
            </div>
      </div>
        </div>
    </div>
  )
}

export default ProductCard
