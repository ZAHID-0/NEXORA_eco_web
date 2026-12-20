// Import useState to control whether the checkout modal is open
import { useState } from 'react';
// Import icons for quantity controls, saving, and deleting
import { Heart, Minus, Plus, Trash2 } from 'lucide-react';
// Import Link for navigation
import { Link } from 'react-router-dom';
// Import illustration shown when the shopping bag is empty
import emptyBag from '../../../assets/illustrations/empty-bag.svg';
// Import the checkout preview modal
import CheckoutModal from '../../../components/manal/bag/CheckoutModal';
// Import the top announcement bar and header
import AnnouncementBar from '../../../components/manal/common/AnnouncementBar';
import Header from '../../../components/manal/common/Header';
// Import DemoDataContext to look up read-only user, product, and store information
import { useDemoData } from '../../../contexts/data/DemoDataContext';
// Import useMarketplace to read and modify cart and saved items
import { useMarketplace } from '../../../contexts/zahid/useMarketplace';
// Import the site footer
import Footer from '../../../layouts/Footer';
// Import the CartItem type
import type { CartItem } from '../../../types/manal';

// Orders reaching $75 qualify for free shipping; otherwise shipping costs $6
const FREE_SHIPPING_LIMIT = 75;
const SHIPPING_FEE = 6;

// Shopping Bag page UI component (/bag)
function Bag() {
  // Read static demo user, products, and stores (order creation belongs in the backend)
  const { users, products, stores } = useDemoData();
  const user = users[0] ?? null;
  // Read cart & saved-for-later items and actions from MarketplaceContext
  const {
    cartItems,
    savedItems,
    removeFromCart,
    updateCartQuantity,
    saveForLater,
    moveToCart,
    removeSavedItem,
  } = useMarketplace();

  // Tracks whether the Checkout modal is currently open
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Match each cart item ID with its full product and store details
  const bagItems: CartItem[] = [];
  for (const line of cartItems) {
    const product = products.find((p) => p.id === line.productId);
    const store = stores.find((s) => s.id === product?.storeId);
    if (product && store) {
      bagItems.push({
        id: `${product.id}-${line.variant ?? ''}`,
        productId: product.id,
        name: product.name,
        storeId: store.id,
        storeName: store.name,
        price: product.price,
        oldPrice: product.oldPrice,
        quantity: line.quantity,
        image: product.image,
        variant: line.variant,
      });
    }
  }

  // Match each saved-for-later item with its product details
  const savedProducts = savedItems
    .map((line) => ({
      product: products.find((p) => p.id === line.productId),
      variant: line.variant,
    }))
    .filter((entry) => entry.product !== undefined);

  // Calculate total item count, subtotal, shipping fee, and final total
  const itemCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = bagItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = bagItems.length > 0 && subtotal < FREE_SHIPPING_LIMIT ? SHIPPING_FEE : 0;
  const total = subtotal + shipping;
  const amountRemaining = Math.max(0, FREE_SHIPPING_LIMIT - subtotal);

  // Collect unique store IDs so items can be grouped by store
  const storeIds: string[] = [];
  for (const item of bagItems) {
    if (!storeIds.includes(item.storeId)) {
      storeIds.push(item.storeId);
    }
  }

  // Close the checkout preview modal (no frontend order creation or cart clearing)
  function handleCloseCheckout() {
    setIsCheckoutOpen(false);
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-gray-800">
      {/* Top announcement banner and main header */}
      <AnnouncementBar />
      <Header />

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-6 sm:px-8">
        {/* Breadcrumb navigation */}
        <p className="text-[11px] text-gray-500">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span className="px-1.5">/</span>
          <span className="font-semibold text-gray-800">Shopping bag</span>
        </p>

        {/* Page title with total item count */}
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-900">
          Shopping bag{' '}
          <span className="text-base font-medium text-gray-500">
            ({itemCount} {itemCount === 1 ? 'item' : 'items'})
          </span>
        </h1>

        {/* Main grid: bag items on the left, order summary on the right */}
        <div className="mt-5 grid items-start gap-4 lg:grid-cols-[1fr_320px]">
          <section className="space-y-4">
            {/* Render one card per store in the bag */}
            {storeIds.map((storeId) => {
              const storeItems = bagItems.filter((item) => item.storeId === storeId);
              const store = stores.find((s) => s.id === storeId);
              const storeSubtotal = storeItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

              return (
                <article key={storeId} className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
                  {/* Store header */}
                  <header className="flex items-center gap-2.5 border-b border-gray-100 px-4 py-3">
                    <Link to={`/store/${storeId}`} className="flex items-center gap-2.5 hover:text-primary">
                      {store && <img src={store.logo} alt="" className="h-7 w-7 rounded-lg object-cover" />}
                      <h2 className="text-xs font-bold">{store?.name ?? 'Store'}</h2>
                    </Link>
                  </header>

                  {/* List of items from this store */}
                  <div className="divide-y divide-gray-100 px-4">
                    {storeItems.map((item) => (
                      <div key={item.id} className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center">
                        <div className="flex min-w-0 items-center gap-3">
                          <Link to={`/product/${item.productId}`}>
                            <img src={item.image} alt={item.name} className="h-14 w-14 rounded-xl bg-gray-100 object-cover" />
                          </Link>
                          <div className="min-w-0">
                            <Link to={`/product/${item.productId}`} className="block truncate text-xs font-semibold text-gray-900 hover:text-primary">
                              {item.name}
                            </Link>
                            {item.variant && <p className="mt-0.5 text-[10px] text-gray-500">Color: {item.variant}</p>}
                            {/* Save for later & Remove buttons */}
                            <div className="mt-1.5 flex gap-3">
                              <button
                                type="button"
                                onClick={() => saveForLater(item.productId, item.variant)}
                                className="flex cursor-pointer items-center gap-1 text-[10px] text-gray-500 hover:text-primary"
                              >
                                <Heart size={11} /> Save for later
                              </button>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.productId, item.variant)}
                                className="flex cursor-pointer items-center gap-1 text-[10px] text-gray-500 hover:text-rose-600"
                              >
                                <Trash2 size={11} /> Remove
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Line price and - / + quantity buttons */}
                        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                          <span className="text-xs font-bold text-gray-900">
                            ${(item.price * item.quantity).toFixed(2)}
                          </span>
                          <div className="flex items-center overflow-hidden rounded-lg border border-gray-200">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${item.name}`}
                              disabled={item.quantity <= 1}
                              onClick={() => updateCartQuantity(item.productId, item.quantity - 1, item.variant)}
                              className="grid h-7 w-7 cursor-pointer place-items-center text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="w-7 text-center text-[11px]">{item.quantity}</span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.name}`}
                              onClick={() => updateCartQuantity(item.productId, item.quantity + 1, item.variant)}
                              className="grid h-7 w-7 cursor-pointer place-items-center text-gray-600 hover:bg-gray-50"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Subtotal footer for this store */}
                  <footer className="flex justify-between border-t border-gray-100 bg-gray-50/50 px-4 py-2.5 text-[10px]">
                    <span className="text-gray-500">{store?.name ?? 'Store'} subtotal</span>
                    <span className="font-bold text-gray-900">${storeSubtotal.toFixed(2)}</span>
                  </footer>
                </article>
              );
            })}

            {/* Empty bag illustration when no items are in the bag */}
            {bagItems.length === 0 && (
              <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
                <img src={emptyBag} alt="" className="mx-auto h-24 w-24" />
                <p className="mt-3 text-sm font-semibold text-gray-700">Your shopping bag is empty.</p>
                <Link to="/shop" className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                  Browse products
                </Link>
              </div>
            )}

            {/* Saved-for-later section */}
            {savedProducts.length > 0 && (
              <section className="rounded-2xl border border-gray-200 bg-white p-4">
                <h2 className="text-sm font-bold text-gray-900">Saved for later</h2>
                <div className="mt-3 divide-y divide-gray-100">
                  {savedProducts.map(({ product, variant }) => (
                    <div key={`${product!.id}-${variant ?? ''}`} className="flex items-center justify-between gap-3 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <Link to={`/product/${product!.id}`} className="shrink-0">
                          <img src={product!.image} alt={product!.name} className="h-12 w-12 rounded-lg object-cover" />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            to={`/product/${product!.id}`}
                            className="block truncate text-xs font-semibold text-gray-900 hover:text-primary"
                          >
                            {product!.name}
                          </Link>
                          <p className="mt-0.5 text-[10px] text-gray-500">
                            ${product!.price.toFixed(2)}
                            {variant ? ` · Color: ${variant}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <button
                          type="button"
                          onClick={() => moveToCart(product!.id, variant)}
                          className="cursor-pointer text-[10px] font-semibold text-primary hover:underline"
                        >
                          Move to bag
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${product!.name} from saved items`}
                          onClick={() => removeSavedItem(product!.id, variant)}
                          className="cursor-pointer text-gray-500 hover:text-rose-600"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </section>

          {/* Right-side order summary box */}
          <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-4">
            <h2 className="text-sm font-bold text-gray-900">Order summary</h2>
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Items subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Shipping</span>
                <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between border-t border-gray-100 pt-3 font-bold">
                <span>Estimated total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Free shipping status message */}
            {bagItems.length > 0 && (
              <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-[10px] font-medium text-emerald-700">
                {shipping === 0
                  ? `Free shipping unlocked (orders of $${FREE_SHIPPING_LIMIT} or more)`
                  : `Add $${amountRemaining.toFixed(2)} more for free shipping`}
              </p>
            )}

            {/* Button to open the checkout modal */}
            <button
              type="button"
              onClick={() => setIsCheckoutOpen(true)}
              disabled={bagItems.length === 0}
              className="mt-4 w-full cursor-pointer rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Continue to checkout →
            </button>
          </aside>
        </div>
      </main>

      <Footer />

      {/* Checkout preview popup modal (mounted only while open so state resets on reopen) */}
      {isCheckoutOpen && (
        <CheckoutModal
          isOpen
          onClose={handleCloseCheckout}
          items={bagItems}
          user={user}
          itemsSubtotal={subtotal}
          shippingFee={shipping}
          estimatedTotal={total}
        />
      )}
    </div>
  );
}

export default Bag;
