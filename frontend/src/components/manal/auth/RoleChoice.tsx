import React from 'react';
import { ShoppingBag, Store } from 'lucide-react';

interface RoleChoiceProps {
  selectedRole: 'shopper' | 'seller';
  onChange: (role: 'shopper' | 'seller') => void;
}

export const RoleChoice: React.FC<RoleChoiceProps> = ({ selectedRole, onChange }) => {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-gray-700 block">
        I want to
      </label>
      <div className="grid grid-cols-2 gap-3">
        {/* Shop Option */}
        <button
          type="button"
          onClick={() => onChange('shopper')}
          className={`flex flex-col text-left p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
            selectedRole === 'shopper'
              ? 'border-primary bg-blue-50/40 text-primary ring-1 ring-primary/20'
              : 'border-gray-200/90 hover:border-gray-300 text-gray-700 bg-white'
          }`}
        >
          <div className="flex items-center gap-2 mb-1.5">
            <ShoppingBag
              size={16}
              className={selectedRole === 'shopper' ? 'text-primary' : 'text-gray-500'}
            />
            <span className="text-xs font-bold text-gray-900">Shop</span>
          </div>
          <p className="text-[11px] text-gray-500 font-normal">
            Browse and buy
          </p>
        </button>

        {/* Sell Option */}
        <button
          type="button"
          onClick={() => onChange('seller')}
          className={`flex flex-col text-left p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
            selectedRole === 'seller'
              ? 'border-primary bg-blue-50/40 text-primary ring-1 ring-primary/20'
              : 'border-gray-200/90 hover:border-gray-300 text-gray-700 bg-white'
          }`}
        >
          <div className="flex items-center gap-2 mb-1.5">
            <Store
              size={16}
              className={selectedRole === 'seller' ? 'text-primary' : 'text-gray-500'}
            />
            <span className="text-xs font-bold text-gray-900">Sell</span>
          </div>
          <p className="text-[11px] text-gray-500 font-normal">
            Open my store
          </p>
        </button>
      </div>
    </div>
  );
};

export default RoleChoice;
