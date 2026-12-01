import React, { useState } from 'react';
import { X, CreditCard, Banknote, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import type { User } from '../../../services/manal/authService';
import type { CartItem } from './BagItem';
import { orderService } from '../../../services/manal/orderService';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (orderId: string) => void;
  items: CartItem[];
  user?: User | null;
  itemsSubtotal: number;
  shippingFee: number;
  estimatedTotal: number;
  clearCart: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  items,
  user = null,
  itemsSubtotal,
  shippingFee,
  estimatedTotal,
  clearCart,
}) => {
  const savedAddresses = user?.addresses || [];
  const defaultAddress = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];

  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    defaultAddress?.id || 'new'
  );
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newPostal, setNewPostal] = useState('');
  const [isPlacing, setIsPlacing] = useState(false);

  if (!isOpen) return null;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPlacing(true);

    const selectedAddress = savedAddresses.find((address) => address.id === selectedAddressId);
    const deliveryAddress = selectedAddressId === 'new'
      ? `${newStreet}, ${newCity} ${newPostal}, United States`
      : selectedAddress
        ? `${selectedAddress.street}, ${selectedAddress.city} ${selectedAddress.postalCode}, ${selectedAddress.country}`
        : '18 Wythe Avenue, Apt 4B, Brooklyn, NY 11249';

    // Group items for creation
    const firstItem = items[0];
    const orderItems = items.map((i) => ({
      productId: i.productId,
      name: i.name,
      qty: i.quantity,
      price: i.price,
      image: i.image,
      variant: i.variant,
    }));

    const newOrder = orderService.createOrder({
      userId: user?.id || 'u1',
      storeId: firstItem?.storeId || 's1',
      storeName: firstItem?.storeName || 'Nexora Marketplace',
      status: 'in_transit',
      statusLabel: 'In transit',
      items: orderItems,
      subtotal: itemsSubtotal,
      shipping: shippingFee,
      total: estimatedTotal,
      deliveryDateText: 'Arrives in 3–5 business days',
      deliveryAddress,
    });

    setTimeout(() => {
      setIsPlacing(false);
      clearCart();
      toast.success(`Order #${newOrder.id} confirmed!`);
      onSuccess(newOrder.id);
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Checkout</h3>
            <p className="text-xs text-gray-500">
              Review delivery and confirm your order
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handlePlaceOrder} className="space-y-6 mt-5">
          {/* Shipping Address Selection */}
          <div>
            <label className="text-xs font-bold text-gray-900 uppercase tracking-wider block mb-2.5">
              Shipping Address
            </label>

            {savedAddresses.length > 0 ? (
              <div className="space-y-2">
                {savedAddresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition ${
                      selectedAddressId === addr.id
                        ? 'border-primary bg-blue-50/30'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="address"
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                      className="mt-1 text-primary focus:ring-primary"
                    />
                    <div className="text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900">{addr.label}</span>
                        {addr.isDefault && (
                          <span className="text-[10px] bg-blue-100 text-primary font-bold px-1.5 py-0.5 rounded">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 mt-0.5">
                        {addr.street}, {addr.city} {addr.postalCode}
                      </p>
                    </div>
                  </label>
                ))}

                <label
                  className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition ${
                    selectedAddressId === 'new'
                      ? 'border-primary bg-blue-50/30'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="address"
                    checked={selectedAddressId === 'new'}
                    onChange={() => setSelectedAddressId('new')}
                    className="text-primary focus:ring-primary"
                  />
                  <span className="text-xs font-semibold text-gray-800">
                    Ship to a different address
                  </span>
                </label>
              </div>
            ) : null}

            {(selectedAddressId === 'new' || savedAddresses.length === 0) && (
              <div className="space-y-3 mt-3 p-4 bg-gray-50 rounded-2xl border border-gray-200/80 text-xs">
                <div>
                  <label className="text-gray-700 font-medium block mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="18 Wythe Avenue, Apt 4B"
                    value={newStreet}
                    onChange={(e) => setNewStreet(e.target.value)}
                    className="w-full bg-white px-3 py-2 rounded-lg border border-gray-200 focus:border-primary outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-gray-700 font-medium block mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Brooklyn, NY"
                      value={newCity}
                      onChange={(e) => setNewCity(e.target.value)}
                      className="w-full bg-white px-3 py-2 rounded-lg border border-gray-200 focus:border-primary outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-gray-700 font-medium block mb-1">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="11249"
                      value={newPostal}
                      onChange={(e) => setNewPostal(e.target.value)}
                      className="w-full bg-white px-3 py-2 rounded-lg border border-gray-200 focus:border-primary outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div>
            <label className="text-xs font-bold text-gray-900 uppercase tracking-wider block mb-2.5">
              Payment Method
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`p-3.5 rounded-xl border-2 flex items-center gap-2.5 text-xs font-bold transition cursor-pointer ${
                  paymentMethod === 'card'
                    ? 'border-primary bg-blue-50/40 text-primary'
                    : 'border-gray-200 text-gray-700 hover:border-gray-300'
                }`}
              >
                <CreditCard size={16} />
                <span>Card (Demo)</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`p-3.5 rounded-xl border-2 flex items-center gap-2.5 text-xs font-bold transition cursor-pointer ${
                  paymentMethod === 'cod'
                    ? 'border-primary bg-blue-50/40 text-primary'
                    : 'border-gray-200 text-gray-700 hover:border-gray-300'
                }`}
              >
                <Banknote size={16} />
                <span>Cash on Delivery</span>
              </button>
            </div>
          </div>

          {/* Order Summary Recap */}
          <div className="bg-gray-50 rounded-2xl p-4 text-xs space-y-2 border border-gray-100">
            <div className="flex justify-between text-gray-600">
              <span>Items ({items.reduce((s, i) => s + i.quantity, 0)})</span>
              <span>${itemsSubtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Delivery</span>
              <span className="text-emerald-600 font-medium">
                {shippingFee === 0 ? 'Free' : `$${shippingFee.toFixed(2)}`}
              </span>
            </div>
            <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-gray-900 text-sm">
              <span>Total to pay</span>
              <span>${estimatedTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-gray-500 text-[11px]">
            <ShieldCheck size={15} className="text-emerald-600 shrink-0" />
            <span>Guaranteed secure payment and buyer protection by Nexora.</span>
          </div>

          {/* Submit */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPlacing}
              className="flex-1 py-3 px-4 rounded-xl bg-primary hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition active:scale-[0.99] cursor-pointer disabled:opacity-50"
            >
              {isPlacing ? 'Placing order...' : 'Place Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CheckoutModal;
