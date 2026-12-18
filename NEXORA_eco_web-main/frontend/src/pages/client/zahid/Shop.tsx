import React from 'react';
import { Link } from 'react-router-dom';
import productsData from '../../../data/zahid/products.json';
import { useCart } from '../../../contexts/manal/CartContext';
import toast from 'react-hot-toast';

export const Shop: React.FC = () => {
  const { addToCart } = useCart();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
      <div className="mb-6">
        <span className="text-xs font-bold text-primary tracking-wider uppercase">
          The Nexora Edit
        </span>
        <h1 className="text-3xl font-extrabold text-gray-900 mt-1">
          Good things, all in one place.
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Discover thoughtful products from independent stores and makers.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {productsData.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-2xl border border-gray-100 p-4 shadow-xs hover:border-gray-200 transition flex flex-col justify-between"
          >
            <div>
              <img
                src={p.image}
                alt={p.name}
                className="w-full h-44 object-cover rounded-xl bg-gray-50 mb-3"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/images/products/headphones.webp';
                }}
              />
              <span className="text-[11px] font-semibold text-primary uppercase">
                {p.category}
              </span>
              <h3 className="font-bold text-gray-900 text-sm mt-0.5">{p.name}</h3>
              <p className="text-xs text-gray-500 mt-1 line-clamp-2">{p.description}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
              <div>
                <span className="font-bold text-gray-900 text-base">${p.price}</span>
                {p.oldPrice && (
                  <span className="text-xs text-gray-400 line-through ml-1.5">
                    ${p.oldPrice}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  addToCart({
                    productId: p.id,
                    name: p.name,
                    storeId: p.storeId,
                    storeName: 'Independent Store',
                    price: p.price,
                    oldPrice: p.oldPrice,
                    quantity: 1,
                    image: p.image,
                    variant: p.colors?.[0] ? `Color: ${p.colors[0]}` : undefined,
                  });
                  toast.success(`Added ${p.name} to bag!`);
                }}
                className="bg-primary hover:bg-blue-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition"
              >
                Add to bag
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Shop;
