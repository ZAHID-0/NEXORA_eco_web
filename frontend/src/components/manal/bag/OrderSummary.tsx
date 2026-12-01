import React from 'react';
import { ArrowRight, Truck } from 'lucide-react';

interface OrderSummaryProps {
  onCheckout: () => void;
  itemsSubtotal: number;
  isFreeShipping: boolean;
  shippingFee: number;
  estimatedTotal: number;
  amountUntilFreeShipping: number;
  hasItems: boolean;
}

export const OrderSummary: React.FC<OrderSummaryProps> = ({
  onCheckout,
  itemsSubtotal,
  isFreeShipping,
  shippingFee,
  estimatedTotal,
  amountUntilFreeShipping,
  hasItems,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs sticky top-24">
      <h3 className="text-lg font-bold text-gray-900 mb-5">
        Order summary
      </h3>

      <div className="space-y-3.5 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>Items subtotal</span>
          <span className="font-semibold text-gray-900">
            ${itemsSubtotal.toFixed(2)}
          </span>
        </div>

        <div className="flex justify-between text-gray-600">
          <span>Shipping</span>
          <span
            className={`font-semibold ${
              isFreeShipping && hasItems ? 'text-emerald-600' : 'text-gray-900'
            }`}
          >
            {hasItems ? (isFreeShipping ? 'Free' : `$${shippingFee.toFixed(2)}`) : '$0.00'}
          </span>
        </div>

        {/* Free shipping banner / progress */}
        {hasItems && (
          <div className="bg-emerald-50 border border-emerald-100/80 rounded-xl p-3 flex items-center gap-2.5 text-emerald-800 text-xs">
            <Truck size={16} className="shrink-0 text-emerald-600" />
            <span>
              {isFreeShipping
                ? 'Free shipping on orders over $75'
                : `Add $${amountUntilFreeShipping.toFixed(2)} more to unlock Free shipping`}
            </span>
          </div>
        )}

        <div className="border-t border-gray-100 pt-3.5 mt-2 flex justify-between text-base font-bold text-gray-900">
          <span>Estimated total</span>
          <span>${hasItems ? estimatedTotal.toFixed(2) : '0.00'}</span>
        </div>
      </div>

      <button
        type="button"
        disabled={!hasItems}
        onClick={onCheckout}
        className="mt-6 w-full bg-primary hover:bg-blue-700 text-white font-semibold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm transition active:scale-[0.99] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span>Continue to checkout</span>
        <ArrowRight size={16} />
      </button>

      <p className="text-[11px] text-gray-400 text-center mt-3">
        Taxes and delivery calculated in checkout
      </p>
    </div>
  );
};

export default OrderSummary;
