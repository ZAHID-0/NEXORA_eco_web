import React from 'react';
import { Heart, Trash2, Minus, Plus } from 'lucide-react';

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  storeId: string;
  storeName: string;
  storeBadge?: string;
  price: number;
  oldPrice?: number | null;
  quantity: number;
  image: string;
  variant?: string;
  shippingNote?: string;
}

interface BagItemProps {
  item: CartItem;
  onUpdateQuantity: (delta: number) => void;
  onRemove: () => void;
  onSaveForLater: () => void;
}

export const BagItem: React.FC<BagItemProps> = ({
  item,
  onUpdateQuantity,
  onRemove,
  onSaveForLater,
}) => {
  return (
    <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 last:border-b-0">
      {/* Product Image & Details */}
      <div className="flex items-start gap-4 flex-1 min-w-0">
        <img
          src={item.image}
          alt={item.name}
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover bg-gray-50 border border-gray-100 shrink-0"
          onError={(e) => {
            // fallback placeholder if image not found
            (e.target as HTMLImageElement).src = '/images/products/headphones.webp';
          }}
        />

        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-gray-900 text-sm sm:text-base leading-snug truncate">
            {item.name}
          </h4>
          {item.variant && (
            <p className="text-xs text-gray-500 mt-0.5 truncate">
              {item.variant}
            </p>
          )}

          {/* Action buttons */}
          <div className="flex items-center gap-4 mt-2.5">
            <button
              type="button"
              onClick={onSaveForLater}
              className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-primary transition font-medium cursor-pointer"
            >
              <Heart size={13} />
              <span>Save for later</span>
            </button>

            <button
              type="button"
              onClick={onRemove}
              className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-rose-600 transition font-medium cursor-pointer"
            >
              <Trash2 size={13} />
              <span>Remove</span>
            </button>
          </div>
        </div>
      </div>

      {/* Price & Quantity Controls */}
      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 shrink-0">
        <div className="text-right">
          <span className="font-bold text-base sm:text-lg text-gray-900">
            ${(item.price * item.quantity).toFixed(0)}
          </span>
          {item.oldPrice && (
            <span className="text-xs text-gray-400 line-through ml-2">
              ${(item.oldPrice * item.quantity).toFixed(0)}
            </span>
          )}
        </div>

        {/* Quantity selector */}
        <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-white shadow-xs">
          <button
            type="button"
            onClick={() => onUpdateQuantity(-1)}
            disabled={item.quantity <= 1}
            aria-label="Decrease quantity"
            className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition cursor-pointer"
          >
            <Minus size={13} />
          </button>
          <span className="w-8 text-center text-xs font-semibold text-gray-900">
            {item.quantity}
          </span>
          <button
            type="button"
            onClick={() => onUpdateQuantity(1)}
            aria-label="Increase quantity"
            className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition cursor-pointer"
          >
            <Plus size={13} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default BagItem;
