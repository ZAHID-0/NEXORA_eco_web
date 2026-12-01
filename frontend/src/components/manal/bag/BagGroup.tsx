import React from 'react';
import BagItem, { type CartItem } from './BagItem';

interface StoreCartGroup {
  storeId: string;
  storeName: string;
  storeBadge: string;
  items: CartItem[];
  subtotal: number;
}

interface BagGroupProps {
  group: StoreCartGroup;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onSaveForLater: (id: string) => void;
}

export const BagGroup: React.FC<BagGroupProps> = ({
  group,
  onUpdateQuantity,
  onRemove,
  onSaveForLater,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6 mb-5">
      {/* Store Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-100 text-primary font-bold text-xs flex items-center justify-center">
            {group.storeBadge}
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-sm">
              {group.storeName}
            </h3>
            <span className="text-[11px] text-gray-400">Independent shop</span>
          </div>
        </div>
      </div>

      {/* Store Items List */}
      <div className="divide-y divide-gray-100">
        {group.items.map((item) => (
          <BagItem
            key={item.id}
            item={item}
            onUpdateQuantity={(delta) => onUpdateQuantity(item.id, delta)}
            onRemove={() => onRemove(item.id)}
            onSaveForLater={() => onSaveForLater(item.id)}
          />
        ))}
      </div>

      {/* Store Subtotal */}
      <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-sm">
        <span className="text-gray-500 font-medium text-xs sm:text-sm">
          {group.storeName} subtotal
        </span>
        <span className="font-bold text-gray-900">
          ${group.subtotal.toFixed(0)}
        </span>
      </div>
    </div>
  );
};

export default BagGroup;
