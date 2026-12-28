// Import useCallback, useEffect, useState, and FormEvent from React
import { useCallback, useEffect, useState, type FormEvent } from 'react';
// Import icons for payment options, confirmation, security, and close button
import { Banknote, CheckCircle2, CreditCard, ShieldCheck, X } from 'lucide-react';
// Import CartItem and User types
import type { CartItem, User } from '../../../types/manal';

// Props accepted by CheckoutModal
interface CheckoutModalProps {
  isOpen: boolean; // True when the modal should be shown
  onClose: () => void; // Function to close the modal
  items: CartItem[]; // Items currently in the bag
  user: User | null; // Current user (with saved addresses)
  itemsSubtotal: number; // Sum of item prices before shipping
  shippingFee: number; // Shipping cost
  estimatedTotal: number; // Subtotal + shippingFee
  onPlaceOrder?: (shipping: {
    country: string;
    shipping_name: string;
    shipping_street: string;
    shipping_city: string;
    shipping_postal_code: string;
  }, paymentMethod: 'card' | 'cod') => Promise<void> | void;
}

// Popup modal UI for picking a delivery address and payment method
function CheckoutModal({
  isOpen,
  onClose,
  items,
  user,
  itemsSubtotal,
  shippingFee,
  estimatedTotal,
  onPlaceOrder,
}: CheckoutModalProps) {
  // Read the user's saved addresses and find the default one
  const savedAddresses = user?.addresses ?? [];
  const defaultAddress = savedAddresses.find((addr) => addr.isDefault) ?? savedAddresses[0];

  // Selected address ID (or 'new' to enter a custom address)
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddress?.id ?? 'new');
  // Selected payment method ('card' or 'cod' for cash on delivery)
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card');
  // Inputs for entering a new shipping address
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  // Switches the modal to the "Order placed" confirmation view after submit
  const [placed, setPlaced] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Reset confirmation view when closing the modal
  const handleClose = useCallback(() => {
    setPlaced(false);
    onClose();
  }, [onClose]);

  // Allow closing the modal with the Escape key
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        handleClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleClose]);

  // Do not render anything while closed
  if (!isOpen) return null;

  // Save real order via onPlaceOrder when provided
  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError('');
    setSubmitting(true);
    try {
      if (!onPlaceOrder) {
        throw new Error('Please sign in before placing an order.');
      }
      const selected = savedAddresses.find((addr) => addr.id === selectedAddressId);
      await onPlaceOrder({
        country: selected?.country || 'Morocco',
        shipping_name: user?.name || 'Customer',
        shipping_street: selected?.street || street,
        shipping_city: selected?.city || city,
        shipping_postal_code: selected?.postalCode || postalCode,
      }, paymentMethod);
      setPlaced(true);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Could not place your order.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-modal-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-gray-100 bg-white p-6 shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Modal header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div>
            <h3 id="checkout-modal-title" className="text-xl font-bold text-gray-900">Checkout</h3>
            <p className="text-xs text-gray-500">Confirm your delivery address and payment method</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close checkout"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={18} />
          </button>
        </div>

        {/* Show confirmation after the backend accepts the order */}
        {placed ? (
          <div className="py-8 text-center">
            <CheckCircle2 size={40} className="mx-auto text-emerald-600" />
            <h4 className="mt-3 text-lg font-bold text-gray-900">Order placed successfully</h4>
            <p className="mt-1 text-xs text-gray-500">
              Your order is saved and will be processed by the store.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-5 cursor-pointer rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            {/* Shipping address selection */}
            <div>
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-gray-900">
                Shipping address
              </p>

              {/* Radio list of saved addresses when available */}
              {savedAddresses.length > 0 && (
                <div className="space-y-2">
                  {savedAddresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-3.5 transition ${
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
                        className="mt-1 accent-primary"
                      />
                      <div className="text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-900">{addr.label}</span>
                          {addr.isDefault && (
                            <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-gray-600">
                          {addr.street}, {addr.city} {addr.postalCode}
                        </p>
                      </div>
                    </label>
                  ))}

                  {/* Option to type a different address */}
                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 transition ${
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
                      className="accent-primary"
                    />
                    <span className="text-xs font-semibold text-gray-800">
                      Ship to a different address
                    </span>
                  </label>
                </div>
              )}

              {/* New address inputs shown when 'new' is selected or user has no saved addresses */}
              {(selectedAddressId === 'new' || savedAddresses.length === 0) && (
                <div className="mt-3 space-y-3 rounded-2xl border border-gray-200/80 bg-gray-50 p-4 text-xs">
                  <label className="block space-y-1 font-medium text-gray-700">
                    <span>Street address</span>
                    <input
                      type="text"
                      required
                      placeholder="Street and apartment"
                      value={street}
                      onChange={(event) => setStreet(event.target.value)}
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none focus:border-primary"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block space-y-1 font-medium text-gray-700">
                      <span>City</span>
                      <input
                        type="text"
                        required
                        placeholder="City"
                        value={city}
                        onChange={(event) => setCity(event.target.value)}
                        className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none focus:border-primary"
                      />
                    </label>
                    <label className="block space-y-1 font-medium text-gray-700">
                      <span>Postal code</span>
                      <input
                        type="text"
                        required
                        placeholder="Postal code"
                        value={postalCode}
                        onChange={(event) => setPostalCode(event.target.value)}
                        className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none focus:border-primary"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* Payment method buttons */}
            <div>
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-gray-900">
                Payment method
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-xl border-2 p-3.5 text-xs font-bold transition ${
                    paymentMethod === 'card'
                      ? 'border-primary bg-blue-50/30 text-primary'
                      : 'border-gray-200 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <CreditCard size={16} />
                  <span>Card</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-xl border-2 p-3.5 text-xs font-bold transition ${
                    paymentMethod === 'cod'
                      ? 'border-primary bg-blue-50/30 text-primary'
                      : 'border-gray-200 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Banknote size={16} />
                  <span>Cash on Delivery</span>
                </button>
              </div>
            </div>

            {/* Order price summary */}
            <div className="space-y-2 rounded-2xl border border-gray-100 bg-gray-50 p-4 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Items ({items.reduce((sum, item) => sum + item.quantity, 0)})</span>
                <span>${itemsSubtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery</span>
                <span className="font-medium text-emerald-600">
                  {shippingFee === 0 ? 'Free' : `$${shippingFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-2 text-sm font-bold text-gray-900">
                <span>Total</span>
                <span>${estimatedTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Info note */}
            <div className="flex items-center gap-2 text-[11px] text-gray-500">
              <ShieldCheck size={15} className="shrink-0 text-emerald-600" />
              <span>Your payment and order details are submitted securely to Nexora.</span>
            </div>

            {submitError && (
              <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {submitError}
              </p>
            )}

            {/* Cancel and Place Order buttons */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 cursor-pointer rounded-xl border border-gray-200 px-4 py-3 text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 cursor-pointer rounded-xl bg-primary px-4 py-3 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
              >
                {submitting ? 'Placing order...' : 'Place order'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default CheckoutModal;
