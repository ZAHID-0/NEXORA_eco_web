import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../../contexts/manal/CartContext';
import BagGroup from '../../../components/manal/bag/BagGroup';
import OrderSummary from '../../../components/manal/bag/OrderSummary';
import CheckoutModal from '../../../components/manal/bag/CheckoutModal';

export const Bag: React.FC = () => {
  const {
    items,
    savedForLater,
    totalCount,
    groupedByStore,
    updateQuantity,
    removeFromCart,
    saveForLater,
    moveToCart,
    removeSaved,
  } = useCart();

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const navigate = useNavigate();

  const handleCheckoutSuccess = (_orderId: string) => {
    setIsCheckoutOpen(false);
    navigate('/account/orders');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-gray-400 mb-6">
        <Link to="/" className="hover:text-primary transition">
          Home
        </Link>
        <span>/</span>
        <span className="text-gray-700 font-medium">Shopping bag</span>
      </nav>

      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 mb-8">
        <div>
          <span className="text-[11px] font-bold text-primary tracking-wider uppercase mb-1 block">
            Your picks, in one place
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            Shopping bag{' '}
            <span className="text-gray-400 font-semibold text-2xl sm:text-3xl">
              ({totalCount} {totalCount === 1 ? 'item' : 'items'})
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
          <ShieldCheck size={16} className="text-emerald-600" />
          <span>Secure, independent shopping</span>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center max-w-xl mx-auto shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-primary flex items-center justify-center mx-auto mb-4">
            <ShoppingBag size={28} />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Your shopping bag is empty
          </h2>
          <p className="text-xs text-gray-500 max-w-sm mx-auto mb-6 leading-relaxed">
            Discover thoughtful products and explore independent stores to find items you'll love.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 bg-primary hover:bg-blue-700 text-white text-xs font-semibold px-6 py-3 rounded-xl shadow-xs transition"
          >
            <span>Explore shop</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Store Groups */}
          <div className="lg:col-span-8 space-y-6">
            {groupedByStore.map((group) => (
              <BagGroup
                key={group.storeId}
                group={group}
                onUpdateQuantity={(id, delta) => updateQuantity(id, delta)}
                onRemove={(id) => removeFromCart(id)}
                onSaveForLater={(id) => saveForLater(id)}
              />
            ))}

            {/* Saved for later section */}
            {savedForLater.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs mt-8">
                <h3 className="font-bold text-gray-900 text-base mb-4">
                  Saved for later ({savedForLater.length})
                </h3>
                <div className="divide-y divide-gray-100">
                  {savedForLater.map((item) => (
                    <div
                      key={item.id}
                      className="py-4 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-14 h-14 rounded-xl object-cover bg-gray-50 border border-gray-100"
                        />
                        <div>
                          <h4 className="font-semibold text-xs sm:text-sm text-gray-900">
                            {item.name}
                          </h4>
                          <p className="text-xs text-gray-500 font-bold mt-0.5">
                            ${item.price}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => moveToCart(item.id)}
                          className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                        >
                          Move to bag
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSaved(item.id)}
                          className="text-xs font-medium text-gray-400 hover:text-rose-600 transition cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-4">
            <OrderSummary onCheckout={() => setIsCheckoutOpen(true)} />
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onSuccess={handleCheckoutSuccess}
      />
    </div>
  );
};

export default Bag;
