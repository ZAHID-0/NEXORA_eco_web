import React from 'react';
import { useParams, Link } from 'react-router-dom';
import productsData from '../../../data/zahid/products.json';
import { useCart } from '../../../contexts/manal/CartContext';
import toast from 'react-hot-toast';

export const Product: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const { addToCart } = useCart();
  const product = productsData.find((p) => p.id === productId) || productsData[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div>
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-96 object-cover rounded-3xl bg-gray-50 border border-gray-100"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/images/products/headphones.webp';
            }}
          />
        </div>
        <div className="space-y-4">
          <span className="text-xs font-bold text-primary uppercase">
            {product.category}
          </span>
          <h1 className="text-3xl font-extrabold text-gray-900">{product.name}</h1>
          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold text-gray-900">${product.price}</span>
            {product.oldPrice && (
              <span className="text-sm text-gray-400 line-through">
                ${product.oldPrice}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">
            {product.description}
          </p>
          <div className="pt-4">
            <button
              type="button"
              onClick={() => {
                addToCart({
                  productId: product.id,
                  name: product.name,
                  storeId: product.storeId,
                  storeName: 'Northline Studio',
                  price: product.price,
                  oldPrice: product.oldPrice,
                  quantity: 1,
                  image: product.image,
                });
                toast.success('Added to bag!');
              }}
              className="bg-primary hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl shadow-xs transition"
            >
              Add to bag · ${product.price}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Product;
