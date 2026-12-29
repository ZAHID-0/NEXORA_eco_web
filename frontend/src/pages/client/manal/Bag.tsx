import { useEffect, useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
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
import { createBackendOrder } from '../../../services/zahid/orderService';
import { createBackendPayment } from '../../../services/oussama/paymentService';
import { fetchBackendProducts } from '../../../services/oussama/productService';
import { fetchBackendStores } from '../../../services/manal/storeService';
import { useAuthUser } from '../../../services/zahid/useAuthUser';
import { notifyRequestError, notifyUser } from '../../../services/zahid/notifications';
import type { Address, CartItem, User } from '../../../types/manal';
import type { Product, Store } from '../../../types/zahid';

function Bag() {
  const { users: demoUsers, products: demoProducts, stores: demoStores } = useDemoData();
  const { user: authUser, isDemo } = useAuthUser();

  const [backendProducts, setBackendProducts] = useState<Product[]>([]);
  const [backendStores, setBackendStores] = useState<Store[]>([]);
  const [backendAddresses, setBackendAddresses] = useState<Address[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(!isDemo);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [catalogAttempt, setCatalogAttempt] = useState(0);

  useEffect(() => {
    if (isDemo) return;
    let active = true;
    Promise.all([fetchBackendProducts(true), fetchBackendStores()])
      .then(([prods, st]) => {
        if (!active) return;
        setBackendProducts(prods);
        setBackendStores(st);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setCatalogError('Product and store details could not be loaded.');
        notifyRequestError(error, 'Product and store details could not be loaded.');
      })
      .finally(() => {
        if (active) setCatalogLoading(false);
      });
    if (authUser) {
      fetchAddresses()
        .then((rows) => { if (active) setBackendAddresses(rows); })
        .catch((error: unknown) => {
          if (active) notifyRequestError(error, 'Saved addresses could not be loaded. You can enter a delivery address during checkout.');
        });
    }
    return () => { active = false; };
  }, [isDemo, authUser, catalogAttempt]);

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
    toggleFavorite,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    bagLoading,
    bagError,
    reloadBag,
  } = useMarketplace();

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [updatingBagItemIds, setUpdatingBagItemIds] = useState<string[]>([]);

  async function changeQuantity(item: CartItem, delta: number) {
    if (updatingBagItemIds.includes(item.id)) return;
    const quantity = item.quantity + delta;
    if (quantity < 1 || (delta > 0 && (item.status !== 'active' || quantity > (item.stock ?? 0)))) return;

    setUpdatingBagItemIds((current) => [...current, item.id]);
    try {
      await updateCartQuantity(item.productId, quantity, item.variant, item.variantId);
    } finally {
      setUpdatingBagItemIds((current) => current.filter((id) => id !== item.id));
    }
  }

  const bagItems: CartItem[] = [];
  for (const line of cartItems) {
    const product = products.find((p) => p.id === line.productId);
    const snapshot = line.productSnapshot;
    const productId = product?.id ?? line.productId;
    const storeId = product?.storeId ?? snapshot?.storeId ?? '';
    const store = stores.find((s) => s.id === storeId);
    bagItems.push({
      id: `${productId}-${line.variantId ?? line.variant ?? ''}`,
      productId,
      name: product?.name ?? snapshot?.name ?? `Product #${productId}`,
      storeId: store?.id ?? storeId,
      storeName: store?.name ?? snapshot?.storeName ?? 'Independent store',
      price: product?.price ?? snapshot?.price ?? 0,
      oldPrice: product?.oldPrice ?? snapshot?.oldPrice ?? null,
      quantity: line.quantity,
      variantName: line.variantName,
      variantId: line.variantId,
      status: product?.status ?? snapshot?.status ?? 'unavailable',
      stock: line.variantStock ?? 0,
      image: product?.image || snapshot?.image || productPlaceholder,
      variant: line.variant,
    });
  }

  const savedProducts: Product[] = [];
  for (const likedId of favoriteProductIds) {
    const product = products.find((p) => p.id === likedId);
    if (product) {
      savedProducts.push(product);
    }
  }

  const itemCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = bagItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = 0;
  const total = subtotal + shipping;
  const unavailableItems = bagItems.filter(
    (item) => item.status !== 'active' || (item.stock ?? 0) < item.quantity,
  );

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
                            {item.variant && <p className="mt-0.5 text-[10px] text-gray-500">{item.variantName ?? 'Option'}: {item.variant}</p>}
                            {(item.status !== 'active' || (item.stock ?? 0) < item.quantity) && (
                              <p className="mt-1 text-[10px] font-semibold text-rose-600">
                                This product option is no longer available for purchase.
                              </p>
                            )}
                            <div className="mt-1.5 flex gap-3">
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.productId, item.variant, item.variantId)}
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
                          <div className="flex items-center gap-2" aria-label={`Quantity for ${item.name}`}>
                            <button
                              type="button"
                              aria-label={`Decrease ${item.name} quantity`}
                              disabled={item.quantity <= 1 || updatingBagItemIds.includes(item.id)}
                              onClick={() => void changeQuantity(item, -1)}
                              className="flex h-7 w-7 items-center justify-center rounded-md border border-gray-200 text-gray-700 hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Minus size={13} />
                            </button>
                            <span aria-live="polite" className="min-w-5 text-center text-xs font-semibold">{item.quantity}</span>
                            <button
                              type="button"
                              aria-label={`Increase ${item.name} quantity`}
                              disabled={item.status !== 'active' || item.quantity >= (item.stock ?? 0) || updatingBagItemIds.includes(item.id)}
                              onClick={() => void changeQuantity(item, 1)}
                              className="flex h-7 w-7 items-center justify-center rounded-md border border-gray-200 text-gray-700 hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Plus size={13} />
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

            {(bagLoading || catalogLoading) && (
              <p role="status" className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
                Loading your bag...
              </p>
            )}

            {(bagError || catalogError) && (
              <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
                <p>{bagError ?? catalogError}</p>
                <button
                  type="button"
                  onClick={() => {
                    if (bagError) void reloadBag();
                    if (catalogError) {
                      setCatalogLoading(true);
                      setCatalogError(null);
                      setCatalogAttempt((current) => current + 1);
                    }
                  }}
                  className="mt-3 rounded-lg bg-rose-700 px-3 py-2 text-xs font-semibold text-white"
                >
                  Try again
                </button>
              </div>
            )}

            {!bagLoading && !catalogLoading && !bagError && !catalogError && cartItems.length === 0 && (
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
                  {savedProducts.map((product) => (
                    <div key={product.id} className="flex items-center justify-between gap-3 py-3">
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
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <button
                          type="button"
                          aria-label={`Remove ${product.name} from saved items`}
                          onClick={() => toggleFavorite(product.id)}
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
                <span>Not calculated</span>
              </div>
              <div className="flex justify-between border-t border-gray-100 pt-3 font-bold">
                <span>Estimated total</span>
                <span>{total.toFixed(2)} Mad</span>
              </div>
            </div>

            {bagItems.length > 0 && (
              <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[10px] font-medium text-amber-800">
                Delivery charges are not provided by the service and are excluded from this total.
              </p>
            )}

            <button
              type="button"
              onClick={() => setIsCheckoutOpen(true)}
              disabled={bagItems.length === 0 || unavailableItems.length > 0}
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
          ) => {
            const grouped = new Map<string, CartItem[]>();
            for (const item of bagItems) {
              const storeItems = grouped.get(item.storeId) ?? [];
              storeItems.push(item);
              grouped.set(item.storeId, storeItems);
            }

            let remainingShipping = shipping;
            let completedOrderCount = 0;
            try {
              for (const [storeId, storeItems] of grouped) {
                const resolvedItems = storeItems.map((item) => {
                  const variantId = Number(item.variantId);
                  if (!Number.isInteger(variantId) || variantId <= 0) {
                    throw new Error(`The selected option for ${item.name} is no longer available. Refresh your bag and try again.`);
                  }
                  return { product_variant_id: variantId, quantity: item.quantity };
                });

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
                  clear_bag: false,
                });
                completedOrderCount += 1;
                await createBackendPayment(order.id, {
                  provider: 'cod',
                  amount: Number(order.total),
                  currency: 'MAD',
                });
              }
            } catch (error) {
              if (completedOrderCount > 0) {
                notifyUser('Some store orders may already have been created. Check My Orders before trying again.');
              }
              throw error;
            }
            if (!await clearCart()) {
              throw new Error('Orders were placed, but the bag could not be cleared. Refresh before retrying.');
            }
          } : undefined}
        />
      )}
    </div>
  );
}

export default Bag;
