import { useState } from 'react';
import { Heart, Minus, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { products, stores } from '../../../data/zahid/catalog';
import users from '../../../data/manal/users.json';
import emptyBag from '../../../assets/illustrations/empty-bag.svg';
import PreviewHeader from '../../../components/manal/common/PreviewHeader';
import AnnouncementBar from '../../../components/manal/common/AnnouncementBar';
import CheckoutModal from '../../../components/manal/bag/CheckoutModal';
import { useMarketplace } from '../../../contexts/zahid/useMarketplace';
import type { CartItem, User } from '../../../types/manal';

function Bag() {
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const { cartItems, savedItems, removeFromCart, updateCartQuantity, saveForLater, moveToCart, removeSavedItem } = useMarketplace();
  const user = users[0] as User;

  const items = cartItems.flatMap((line) => {
    const product = products.find((entry) => entry.id === line.productId);
    const store = stores.find((entry) => entry.id === product?.storeId);
    return product && store ? [{ product, store, quantity: line.quantity, variant: line.variant }] : [];
  });
  const savedProducts = savedItems.flatMap((line) => {
    const product = products.find((entry) => entry.id === line.productId);
    return product ? [{ product, quantity: line.quantity, variant: line.variant }] : [];
  });

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => total + item.product.price * item.quantity, 0);
  const shipping = items.length > 0 && subtotal < 75 ? 6 : 0;
  const total = subtotal + shipping;
  const storeIds = [...new Set(items.map((item) => item.store.id))];

  const checkoutItems: CartItem[] = items.map(({ product, store, quantity, variant }) => ({
    id: `${product.id}-${variant ?? ''}`,
    productId: product.id,
    name: product.name,
    storeId: store.id,
    storeName: store.name,
    price: product.price,
    oldPrice: product.oldPrice,
    quantity,
    image: product.image,
    variant,
  }));

  return (
    <div className="min-h-screen bg-background text-gray-800">
      <AnnouncementBar />
      <PreviewHeader user={user} cartCount={itemCount} />
      <main className="mx-auto max-w-6xl px-5 py-5 sm:px-8">
        <p className="text-[11px] text-gray-500">
          Home <span className="px-1.5">/</span>
          <span className="font-semibold text-gray-800">Shopping bag</span>
        </p>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">Your picks, in one place</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
              Shopping bag <span className="text-base font-medium text-gray-500">({itemCount} items)</span>
            </h1>
          </div>
          <p className="text-xs font-medium text-gray-600">✓ <span className="ml-1">Frontend preview</span></p>
        </div>

        <div className="mt-5 grid items-start gap-4 lg:grid-cols-[1fr_320px]">
          <section aria-label="Bag items" className="space-y-4">
            {storeIds.map((storeId) => {
              const storeItems = items.filter((item) => item.store.id === storeId);
              const store = storeItems[0].store;
              const storeSubtotal = storeItems.reduce(
                (sum, item) => sum + item.product.price * item.quantity,
                0,
              );

              return (
                <article key={storeId} className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
                  <header className="flex items-center gap-2.5 border-b border-gray-100 px-4 py-3">
                    <Link to={`/store/${store.id}`} className="flex items-center gap-2.5 hover:text-primary">
                      <img src={store.logo} alt="" className="h-7 w-7 rounded-lg object-cover" />
                      <h2 className="text-xs font-bold">{store.name}</h2>
                    </Link>
                    <span className="text-[10px] text-gray-500">Independent shop</span>
                  </header>

                  <div className="divide-y divide-gray-100 px-4">
                    {storeItems.map(({ product, quantity, variant }) => (
                      <div key={`${product.id}-${variant ?? ''}`} className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center">
                        <div className="flex min-w-0 items-center gap-3">
                          <Link to={`/product/${product.id}`} aria-label={`View ${product.name}`}>
                            <img src={product.image} alt={product.name} className="h-14 w-14 shrink-0 rounded-xl bg-gray-100 object-cover" />
                          </Link>
                          <div className="min-w-0">
                            <Link to={`/product/${product.id}`} className="block truncate text-xs font-semibold text-gray-900 hover:text-primary">{product.name}</Link>
                            <p className="mt-1 text-[10px] text-gray-500">
                              {variant ? `Color: ${variant} · ` : ''}{store.shipping}
                            </p>
                            <div className="mt-1.5 flex gap-3">
                              <button
                                type="button"
                                onClick={() => saveForLater(product.id, variant)}
                                className="flex items-center gap-1 text-[10px] text-gray-500 hover:text-primary"
                              >
                                <Heart size={11} /> Save for later
                              </button>
                              <button
                                type="button"
                                onClick={() => removeFromCart(product.id, variant)}
                                className="flex items-center gap-1 text-[10px] text-gray-500 hover:text-rose-600"
                              >
                                <Trash2 size={11} /> Remove
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                          <div className="text-right">
                            <span className="text-xs font-bold text-gray-900">
                              ${(product.price * quantity).toFixed(2)}
                            </span>
                            {product.oldPrice && (
                              <span className="ml-1.5 text-[10px] text-gray-400 line-through">
                                ${(product.oldPrice * quantity).toFixed(2)}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center overflow-hidden rounded-lg border border-gray-200">
                            <button
                              type="button"
                              aria-label={`Decrease ${product.name} quantity`}
                              disabled={quantity <= 1}
                              onClick={() => updateCartQuantity(product.id, quantity - 1, variant)}
                              className="grid h-7 w-7 place-items-center text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="w-7 text-center text-[11px]">{quantity}</span>
                            <button
                              type="button"
                              aria-label={`Increase ${product.name} quantity`}
                              onClick={() => updateCartQuantity(product.id, quantity + 1, variant)}
                              className="grid h-7 w-7 place-items-center text-gray-600 hover:bg-gray-50"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <footer className="flex justify-between border-t border-gray-100 bg-gray-50/50 px-4 py-2.5 text-[10px]">
                    <span className="text-gray-500">{store.name} subtotal</span>
                    <span className="font-bold text-gray-900">${storeSubtotal.toFixed(2)}</span>
                  </footer>
                </article>
              );
            })}

            {items.length === 0 && (
              <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
                <img src={emptyBag} alt="" className="mx-auto h-24 w-24" />
                <p className="mt-3 text-sm font-semibold text-gray-700">Your shopping bag is empty.</p>
                <p className="mt-1 text-xs text-gray-500">Add a product to see it here.</p>
                <Link to="/shop" className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-dark">
                  Browse products
                </Link>
              </div>
            )}

            {savedProducts.length > 0 && (
              <section className="rounded-2xl border border-gray-200 bg-white p-4">
                <h2 className="text-sm font-bold text-gray-900">Saved for later</h2>
                <div className="mt-3 divide-y divide-gray-100">
                  {savedProducts.map(({ product, quantity, variant }) => (
                    <div key={`${product.id}-${variant ?? ''}`} className="flex items-center justify-between gap-3 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <img src={product.image} alt={product.name} className="h-12 w-12 rounded-lg object-cover" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-gray-900">{product.name}</p>
                          {variant && <p className="text-[10px] text-gray-500">{variant}</p>}
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <button type="button" onClick={() => moveToCart(product.id, variant)} className="text-[10px] font-semibold text-primary hover:underline">
                          Move to bag
                        </button>
                        <button type="button" onClick={() => removeSavedItem(product.id, variant)} aria-label={`Remove ${product.name} from saved items`} className="text-gray-500 hover:text-rose-600">
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <span className="text-xs text-gray-500">Qty {quantity}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </section>

          <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-4">
            <h2 className="text-sm font-bold text-gray-900">Order summary</h2>
            <div className="mt-4 space-y-3 text-[11px]">
              <div className="flex justify-between"><span className="text-gray-500">Items subtotal</span><span>${subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Shipping</span><span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span></div>
              <div className="flex justify-between border-t border-gray-100 pt-3 text-xs font-bold"><span>Estimated total</span><span>${total.toFixed(2)}</span></div>
            </div>
            {items.length > 0 && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-[10px] font-medium text-emerald-700">✓ Free shipping on orders over $75</p>}
            <button
              type="button"
              onClick={() => setIsCheckoutOpen(true)}
              disabled={items.length === 0}
              className="mt-4 w-full rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
            >
              Continue to checkout <span className="ml-1">→</span>
            </button>
            <p className="mt-2 text-center text-[9px] text-gray-400">Checkout is a frontend preview; no order will be placed.</p>
          </aside>
        </div>
      </main>

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={checkoutItems}
        user={user}
        itemsSubtotal={subtotal}
        shippingFee={shipping}
        estimatedTotal={total}
      />
    </div>
  );
}

export default Bag;
