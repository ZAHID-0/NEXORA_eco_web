import { useEffect, useState } from 'react';
import { Heart, Minus, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import emptyBag from '../../../assets/illustrations/empty-bag.svg';
import productPlaceholder from '../../../assets/placeholders/product.svg';
import storeLogoPlaceholder from '../../../assets/placeholders/store-logo.svg';
import CheckoutModal from '../../../components/manal/bag/CheckoutModal';
import AnnouncementBar from '../../../components/manal/common/AnnouncementBar';
import Header from '../../../components/manal/common/Header';
import { useDemoData } from '../../../contexts/data/DemoDataContext';
import { useMarketplace } from '../../../contexts/zahid/useMarketplace';
import Footer from '../../../layouts/Footer';
import { fetchAddresses } from '../../../services/oussama/addressService';
import { createBackendOrder, createBackendPayment } from '../../../services/zahid/orderService';
import { apiRequest } from '../../../services/zahid/api';
import { fetchBackendProducts } from '../../../services/oussama/productService';
import { fetchBackendStores } from '../../../services/manal/storeService';
import { useAuthUser } from '../../../services/zahid/useAuthUser';
import type { Address, CartItem, User } from '../../../types/manal';
import type { Product, Store } from '../../../types/zahid';

const FREE_SHIPPING_LIMIT = 300;
const SHIPPING_FEE = 30;

function Bag() {
  const { users: demoUsers, products: demoProducts, stores: demoStores } = useDemoData();
  const { user: authUser, isDemo } = useAuthUser();

  const [backendProducts, setBackendProducts] = useState<Product[]>([]);
  const [backendStores, setBackendStores] = useState<Store[]>([]);
  const [backendAddresses, setBackendAddresses] = useState<Address[]>([]);

  useEffect(() => {
    if (isDemo) return;
    let active = true;
    Promise.all([fetchBackendProducts(), fetchBackendStores()])
      .then(([prods, st]) => {
        if (!active) return;
        setBackendProducts(prods);
        setBackendStores(st);
      })
      .catch(() => {
        if (!active) return;
        setBackendProducts([]);
        setBackendStores([]);
      });
    if (authUser) {
      fetchAddresses()
        .then((rows) => { if (active) setBackendAddresses(rows); })
        .catch(() => { if (active) setBackendAddresses([]); });
    }
    return () => { active = false; };
  }, [isDemo, authUser]);

  const products = isDemo ? demoProducts : backendProducts;
  const stores = isDemo ? demoStores : backendStores;

  const checkoutUser: User | null = isDemo
    ? (demoUsers[0] ?? null)
    : authUser
      ? {
        id: String(authUser.id),
        name: authUser.name,
        email: authUser.email,
        role: authUser.role ?? 'shopper',
        phone: authUser.phone ?? '',
        avatar: authUser.avatar_url ?? null,
        addresses: backendAddresses,
      }
      : null;

  const {
    favoriteProductIds,
    cartItems,
    savedItems,
    toggleFavorite,
    removeFromCart,
    updateCartQuantity,
    saveForLater,
    moveToCart,
    removeSavedItem,
  } = useMarketplace();

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const bagItems: CartItem[] = [];
  for (const line of cartItems) {
    const product = products.find((p) => p.id === line.productId);
    if (!product) continue;
    const store = stores.find((s) => s.id === product.storeId);
    bagItems.push({
      id: `${product.id}-${line.variant ?? ''}`,
      productId: product.id,
      name: product.name,
      storeId: store?.id ?? product.storeId,
      storeName: store?.name ?? 'Independent store',
      price: product.price,
      oldPrice: product.oldPrice,
      quantity: line.quantity,
      image: product.image || productPlaceholder,
      variant: line.variant,
    });
  }

  // Merge saved-for-later items with liked products so both always appear cleanly.
  const savedKeys = new Set<string>();
  const savedProducts: { product: Product; variant?: string; isLiked: boolean }[] = [];
  for (const line of savedItems) {
    const product = products.find((p) => p.id === line.productId);
    if (product && !savedKeys.has(product.id)) {
      savedKeys.add(product.id);
      savedProducts.push({ product, variant: line.variant, isLiked: favoriteProductIds.includes(product.id) });
    }
  }
  for (const likedId of favoriteProductIds) {
    if (savedKeys.has(likedId)) continue;
    const product = products.find((p) => p.id === likedId);
    if (product) {
      savedKeys.add(likedId);
      savedProducts.push({ product, isLiked: true });
    }
  }

  const itemCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = bagItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = bagItems.length > 0 && subtotal < FREE_SHIPPING_LIMIT ? SHIPPING_FEE : 0;
  const total = subtotal + shipping;
  const amountRemaining = Math.max(0, FREE_SHIPPING_LIMIT - subtotal);

  const storeIds: string[] = [];
  for (const item of bagItems) {
    if (!storeIds.includes(item.storeId)) {
      storeIds.push(item.storeId);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-gray-800">
      <AnnouncementBar />
      <Header />

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-6 sm:px-8">
        <p className="text-[11px] text-gray-500">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span className="px-1.5">/</span>
          <span className="font-semibold text-gray-800">Shopping bag</span>
        </p>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-900">
          Shopping bag{' '}
          <span className="text-base font-medium text-gray-500">
            ({itemCount} {itemCount === 1 ? 'item' : 'items'})
          </span>
        </h1>

        <div className="mt-5 grid items-start gap-4 lg:grid-cols-[1fr_320px]">
          <section className="space-y-4">
            {storeIds.map((storeId) => {
              const storeItems = bagItems.filter((item) => item.storeId === storeId);
              const store = stores.find((s) => s.id === storeId);
              const storeSubtotal = storeItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

              return (
                <article key={storeId} className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
                  <header className="flex items-center gap-2.5 border-b border-gray-100 px-4 py-3">
                    <Link to={`/store/${storeId}`} className="flex items-center gap-2.5 hover:text-primary">
                      <img
                        src={store?.logo || storeLogoPlaceholder}
                        alt=""
                        onError={(event) => { event.currentTarget.src = storeLogoPlaceholder; }}
                        className="h-7 w-7 rounded-lg object-cover"
                      />
                      <h2 className="text-xs font-bold">{store?.name ?? 'Independent store'}</h2>
                    </Link>
                  </header>

                  <div className="divide-y divide-gray-100 px-4">
                    {storeItems.map((item) => (
                      <div key={item.id} className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center">
                        <div className="flex min-w-0 items-center gap-3">
                          <Link to={`/product/${item.productId}`}>
                            <img
                              src={item.image || productPlaceholder}
                              alt={item.name}
                              onError={(event) => { event.currentTarget.src = productPlaceholder; }}
                              className="h-14 w-14 rounded-xl bg-gray-100 object-cover"
                            />
                          </Link>
                          <div className="min-w-0">
                            <Link to={`/product/${item.productId}`} className="block truncate text-xs font-semibold text-gray-900 hover:text-primary">
                              {item.name}
                            </Link>
                            {item.variant && <p className="mt-0.5 text-[10px] text-gray-500">Color: {item.variant}</p>}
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

                        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                          <span className="text-xs font-bold text-gray-900">
                            {(item.price * item.quantity).toFixed(2)} Mad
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

                  <footer className="flex justify-between border-t border-gray-100 bg-gray-50/50 px-4 py-2.5 text-[10px]">
                    <span className="text-gray-500">{store?.name ?? 'Store'} subtotal</span>
                    <span className="font-bold text-gray-900">{storeSubtotal.toFixed(2)} Mad</span>
                  </footer>
                </article>
              );
            })}

            {bagItems.length === 0 && (
              <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
                <img src={emptyBag} alt="" className="mx-auto h-24 w-24" />
                <p className="mt-3 text-sm font-semibold text-gray-700">Your shopping bag is empty.</p>
                <Link to="/shop" className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                  Browse products
                </Link>
              </div>
            )}

            {savedProducts.length > 0 && (
              <section className="rounded-2xl border border-gray-200 bg-white p-4">
                <h2 className="text-sm font-bold text-gray-900">Saved &amp; liked items</h2>
                <div className="mt-3 divide-y divide-gray-100">
                  {savedProducts.map(({ product, variant, isLiked }) => (
                    <div key={`${product.id}-${variant ?? ''}`} className="flex items-center justify-between gap-3 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <Link to={`/product/${product.id}`} className="shrink-0">
                          <img
                            src={product.image || productPlaceholder}
                            alt={product.name}
                            onError={(event) => { event.currentTarget.src = productPlaceholder; }}
                            className="h-12 w-12 rounded-lg object-cover"
                          />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            to={`/product/${product.id}`}
                            className="block truncate text-xs font-semibold text-gray-900 hover:text-primary"
                          >
                            {product.name}
                          </Link>
                          <p className="mt-0.5 text-[10px] text-gray-500">
                            {product.price.toFixed(2)} Mad
                            {variant ? ` · Color: ${variant}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <button
                          type="button"
                          onClick={() => moveToCart(product.id, variant)}
                          className="cursor-pointer text-[10px] font-semibold text-primary hover:underline"
                        >
                          Move to bag
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${product.name} from saved items`}
                          onClick={() => {
                            if (isLiked) toggleFavorite(product.id);
                            else removeSavedItem(product.id, variant);
                          }}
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

          <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-4">
            <h2 className="text-sm font-bold text-gray-900">Order summary</h2>
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Items subtotal</span>
                <span>{subtotal.toFixed(2)} Mad</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Shipping</span>
                <span>{shipping === 0 ? 'Free' : `${shipping.toFixed(2)} Mad`}</span>
              </div>
              <div className="flex justify-between border-t border-gray-100 pt-3 font-bold">
                <span>Estimated total</span>
                <span>{total.toFixed(2)} Mad</span>
              </div>
            </div>

            {bagItems.length > 0 && (
              <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-[10px] font-medium text-emerald-700">
                {shipping === 0
                  ? `Free shipping unlocked (orders of ${FREE_SHIPPING_LIMIT} Mad or more)`
                  : `Add ${amountRemaining.toFixed(2)} Mad more for free shipping`}
              </p>
            )}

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

      {isCheckoutOpen && (
        <CheckoutModal
          isOpen
          onClose={() => setIsCheckoutOpen(false)}
          items={bagItems}
          user={checkoutUser}
          itemsSubtotal={subtotal}
          shippingFee={shipping}
          estimatedTotal={total}
          onPlaceOrder={!isDemo && authUser ? async (
            shippingDetails: {
              country: string;
              shipping_name: string;
              shipping_street: string;
              shipping_city: string;
              shipping_postal_code: string;
            },
            paymentMethod: 'card' | 'cod',
          ) => {
            const grouped = new Map<string, CartItem[]>();
            for (const item of bagItems) {
              const storeItems = grouped.get(item.storeId) ?? [];
              storeItems.push(item);
              grouped.set(item.storeId, storeItems);
            }

            let remainingShipping = shipping;
            for (const [storeId, storeItems] of grouped) {
              const resolvedItems = await Promise.all(storeItems.map(async (item) => {
                const data = await apiRequest<{
                  selectedProduct: {
                    variants?: Array<{ id: number; option_name: string; option_value: string }>;
                  };
                }>(`/api/products/${Number(item.productId)}`);
                const variants = data.selectedProduct.variants ?? [];
                const variant = item.variant
                  ? variants.find((candidate) =>
                    candidate.option_name === 'color' &&
                    candidate.option_value === item.variant
                  ) ?? variants[0]
                  : variants[0];
                if (!variant) throw new Error(`No variant is available for ${item.name}.`);
                return {
                  product_variant_id: variant.id,
                  quantity: item.quantity,
                };
              }));

              const storeShipping = remainingShipping;
              remainingShipping = 0;
              const order = await createBackendOrder({
                store_id: Number(storeId),
                shipping_fee: storeShipping,
                    country: shippingDetails.country,
                    shipping_name: shippingDetails.shipping_name,
                    shipping_street: shippingDetails.shipping_street,
                    shipping_city: shippingDetails.shipping_city,
                    shipping_postal_code: shippingDetails.shipping_postal_code,
                items: resolvedItems,
                clear_bag: true,
              });
              await createBackendPayment(order.id, {
                provider: paymentMethod,
                amount: Number(order.total),
                currency: 'MAD',
              });
            }
            for (const item of bagItems) {
              removeFromCart(item.productId, item.variant);
            }
          } : undefined}
        />
      )}
    </div>
  );
}

export default Bag;
