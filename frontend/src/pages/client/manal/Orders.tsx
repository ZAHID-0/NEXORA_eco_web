import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import productPlaceholder from '../../../assets/placeholders/product.svg';
import AccountSidebar from '../../../components/manal/common/AccountSidebar';
import Header from '../../../components/manal/common/Header';
import { useDemoData } from '../../../contexts/data/DemoDataContext';
import { fetchBackendOrders, updateBackendOrderStatus } from '../../../services/manal/orderService';
import { useAuthUser } from '../../../services/zahid/useAuthUser';
import type { OrderFilterStatus } from '../../../types/manal';
import type { OrderStatus, SellerOrder } from '../../../types/oussama';
import type { BackendOrder } from '../../../types/zahid';

const filterButtons: { id: OrderFilterStatus; label: string }[] = [
  { id: 'all', label: 'All orders' },
  { id: 'processing', label: 'Processing' },
  { id: 'in_transit', label: 'In transit' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' },
];

function getStatusBadge(status: string) {
  if (status === 'processing') return { label: 'Processing', style: 'bg-gray-100 text-gray-700' };
  if (status === 'in_transit' || status === 'shipped') return { label: 'In transit', style: 'bg-blue-50 text-primary' };
  if (status === 'delivered' || status === 'completed') return { label: 'Delivered', style: 'bg-emerald-50 text-emerald-700' };
  return { label: 'Cancelled', style: 'bg-rose-50 text-rose-600' };
}

function statusMatchesFilter(status: string, filter: OrderFilterStatus): boolean {
  if (filter === 'all') return true;
  if (filter === 'in_transit') return status === 'in_transit' || status === 'shipped';
  if (filter === 'delivered') return status === 'delivered' || status === 'completed';
  return status === filter;
}

function formatOrderDate(date?: string) {
  if (!date) return '';
  const parsed = new Date(date.includes('T') ? date : `${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function Orders() {
  const { users, orders: demoOrders, products, stores } = useDemoData();
  const { user, loading, isDemo } = useAuthUser();

  const [activeFilter, setActiveFilter] = useState<OrderFilterStatus>('all');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<SellerOrder | null>(null);
  const [backendOrders, setBackendOrders] = useState<BackendOrder[]>([]);
  const [ordersError, setOrdersError] = useState('');
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersAttempt, setOrdersAttempt] = useState(0);
  const [selectedBackendOrder, setSelectedBackendOrder] = useState<BackendOrder | null>(null);
  const [cancellingOrder, setCancellingOrder] = useState(false);
  const [completingOrder, setCompletingOrder] = useState(false);
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    if (!user || isDemo) return;
    let active = true;
    fetchBackendOrders()
      .then((rows) => {
        if (active) {
          setBackendOrders(rows);
          setOrdersError('');
        }
      })
      .catch((error) => {
        if (active) setOrdersError(error instanceof Error ? error.message : 'Could not load orders.');
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, isDemo, ordersAttempt]);

  useEffect(() => {
    if (!selectedOrder) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setSelectedOrder(null);
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedOrder]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-gray-800">
        <Header showTabs={false} />
        <main className="mx-auto max-w-xl px-5 py-12 text-center text-sm text-gray-500">
          Loading orders...
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background text-gray-800">
        <Header showTabs={false} />
        <main className="mx-auto max-w-xl px-5 py-12">
          <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
            <h1 className="text-xl font-bold text-gray-900">Sign in to view your orders</h1>
            <p className="mt-1 text-xs text-gray-500">Track your purchases and order history.</p>
            <Link
              to="/login"
              className="mt-4 inline-flex rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Sign in
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const demoUser = isDemo ? (users[0] ?? null) : null;
  const activeOrdersCount = isDemo
    ? demoOrders.filter(
      (order) => order.userId === demoUser?.id && (order.status === 'in_transit' || order.status === 'processing'),
    ).length
    : backendOrders.filter((order) => order.status === 'processing' || order.status === 'in_transit' || order.status === 'shipped').length;

  async function handleCancelBackendOrder() {
    if (!selectedBackendOrder) return;
    setCancellingOrder(true);
    setCancelError('');
    try {
      const updated = await updateBackendOrderStatus(selectedBackendOrder.id, 'cancelled');
      setBackendOrders((current) => current.map((order) => order.id === updated.id ? updated : order));
      setSelectedBackendOrder(updated);
    } catch (error) {
      setCancelError(error instanceof Error ? error.message : 'Could not cancel this order.');
    } finally {
      setCancellingOrder(false);
    }
  }

  async function handleCompleteBackendOrder() {
    if (!selectedBackendOrder) return;
    setCompletingOrder(true);
    setCancelError('');
    try {
      const updated = await updateBackendOrderStatus(selectedBackendOrder.id, 'completed');
      setBackendOrders((current) => current.map((order) => order.id === updated.id ? updated : order));
      setSelectedBackendOrder(updated);
    } catch (error) {
      setCancelError(error instanceof Error ? error.message : 'Could not mark this order as completed.');
    } finally {
      setCompletingOrder(false);
    }
  }

  function getStoreName(storeId: string) {
    return stores.find((s) => s.id === storeId)?.name ?? 'Independent store';
  }

  function getProductImage(productId: string) {
    return products.find((p) => p.id === productId)?.image || productPlaceholder;
  }

  const visibleDemoOrders = isDemo
    ? demoOrders
      .filter((order) => order.userId === demoUser?.id)
      .filter((order) => {
        const matchesStatus = statusMatchesFilter(order.status, activeFilter);
        const itemNames = order.items.map((item) => item.name).join(' ');
        const text = `${order.id} ${getStoreName(order.storeId)} ${itemNames}`.toLowerCase();
        return matchesStatus && text.includes(search.toLowerCase());
      })
    : [];

  const visibleBackendOrders = !isDemo
    ? backendOrders.filter((order) => {
      const matchesStatus = statusMatchesFilter(order.status, activeFilter);
      const text = `${order.id} ${order.country ?? ''} ${order.tracking_number ?? ''}`.toLowerCase();
      return matchesStatus && text.includes(search.toLowerCase());
    })
    : [];

  return (
    <div className="min-h-screen bg-background text-gray-800">
      <Header showTabs={false} />

      <div className="flex flex-col md:flex-row">
        <AccountSidebar activePage="orders" activeOrdersCount={activeOrdersCount} />

        <main className="min-w-0 flex-1 px-5 py-7 sm:px-8">
          <div className="mx-auto max-w-5xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
              Your account{isDemo ? ' · Demo data' : ''}
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">My orders</h1>
            <p className="mt-1 text-sm text-gray-500">
              Track your purchases from independent stores, all in one place.
            </p>

            <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
              <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                <div className="flex w-fit flex-wrap gap-1 rounded-xl border border-gray-200 bg-gray-50 p-1">
                  {filterButtons.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveFilter(tab.id)}
                      className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold ${
                        activeFilter === tab.id
                          ? 'bg-white text-primary shadow-xs'
                          : 'text-gray-500 hover:text-gray-800'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <label className="relative w-full lg:max-w-xs">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search orders"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-primary"
                  />
                </label>
              </div>

              {ordersError && (
                <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                  <span>{ordersError}</span>
                  <button type="button" onClick={() => {
                    setOrdersLoading(true);
                    setOrdersError('');
                    setOrdersAttempt((attempt) => attempt + 1);
                  }} className="font-semibold underline">Try again</button>
                </div>
              )}

              <p className="mt-4 text-xs text-gray-500">
                Showing{' '}
                <strong className="text-gray-800">
                  {isDemo ? visibleDemoOrders.length : visibleBackendOrders.length}{' '}
                  {(isDemo ? visibleDemoOrders.length : visibleBackendOrders.length) === 1 ? 'order' : 'orders'}
                </strong>
              </p>

              <div className="mt-4 space-y-3">
                {isDemo
                  ? visibleDemoOrders.map((order) => {
                    const firstItem = order.items[0];
                    const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0);
                    const badge = getStatusBadge(order.status as OrderStatus);

                    return (
                      <article
                        key={order.id}
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-200 p-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <Link to={`/product/${firstItem.productId}`}>
                            <img
                              src={getProductImage(firstItem.productId)}
                              alt={firstItem.name}
                              className="h-16 w-16 shrink-0 rounded-xl bg-gray-100 object-cover"
                            />
                          </Link>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="text-sm font-bold text-gray-900">{order.id}</h2>
                              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${badge.style}`}>
                                {badge.label}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-gray-500">
                              {formatOrderDate(order.date)} · {itemCount} {itemCount === 1 ? 'item' : 'items'} ·{' '}
                              <Link to={`/store/${order.storeId}`} className="hover:text-primary hover:underline">
                                {getStoreName(order.storeId)}
                              </Link>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                          <p className="text-sm font-bold text-gray-900">{order.total.toFixed(2)} Mad</p>
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="cursor-pointer text-xs font-semibold text-primary hover:underline"
                          >
                            View details
                          </button>
                        </div>
                      </article>
                    );
                  })
                  : visibleBackendOrders.map((order) => {
                    const badge = getStatusBadge(order.status);
                    return (
                      <article
                        key={order.id}
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-200 p-4 sm:flex-row sm:items-center"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-sm font-bold text-gray-900">Order #{order.id}</h2>
                            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${badge.style}`}>
                              {badge.label}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-gray-500">
                            {formatOrderDate(order.created_at)}
                            {order.store?.name ? ` · ${order.store.name}` : ''}
                            {order.country ? ` · ${order.country}` : ''}
                            {order.tracking_number ? ` · Tracking: ${order.tracking_number}` : ''}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-gray-900">{Number(order.total).toFixed(2)} Mad</p>
                          <p className="text-[11px] text-gray-500">
                            Subtotal {Number(order.subtotal).toFixed(2)} · Shipping {Number(order.shipping_fee).toFixed(2)}
                          </p>
                          <button
                            type="button"
                            onClick={() => setSelectedBackendOrder(order)}
                            className="mt-2 cursor-pointer text-xs font-semibold text-primary hover:underline"
                          >
                            View details
                          </button>
                        </div>
                      </article>
                    );
                  })}

                {ordersLoading && !isDemo && (
                  <p role="status" className="rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-500">
                    Loading your orders...
                  </p>
                )}
                {!ordersLoading && !ordersError && (isDemo ? visibleDemoOrders.length : visibleBackendOrders.length) === 0 && (
                  <div className="rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-500">
                    <p>{isDemo ? 'No orders match your search.' : 'You have no orders yet.'}</p>
                    <Link to="/stores" className="mt-2 inline-block font-semibold text-primary hover:underline">
                      Browse stores
                    </Link>
                  </div>
                )}
              </div>
            </section>
          </div>
        </main>
      </div>

      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-details-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <h3 id="order-details-title" className="text-xl font-bold text-gray-900">
                  {selectedOrder.id}
                </h3>
                <p className="text-xs text-gray-500">
                  Ordered on {formatOrderDate(selectedOrder.date)} from {getStoreName(selectedOrder.storeId)}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close order details"
                onClick={() => setSelectedOrder(null)}
                className="cursor-pointer rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>
            <div className="my-5 space-y-3">
              {selectedOrder.items.map((item, index) => (
                <div
                  key={`${item.productId}-${index}`}
                  className="flex items-center justify-between border-b border-gray-100 pb-2 last:border-b-0"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={getProductImage(item.productId)}
                      alt={item.name}
                      className="h-12 w-12 rounded-lg bg-gray-50 object-cover"
                    />
                    <div>
                      <p className="text-xs font-semibold text-gray-900">{item.name}</p>
                      <p className="text-[11px] text-gray-500">Qty: {item.qty}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {selectedOrder.status === 'delivered' && (
                      <Link
                        to={`/product/${item.productId}`}
                        onClick={() => setSelectedOrder(null)}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Rate product
                      </Link>
                    )}
                    <span className="text-xs font-bold text-gray-900">
                      {(item.price * item.qty).toFixed(2)} Mad
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-2 rounded-2xl bg-gray-50 p-4 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{selectedOrder.subtotal.toFixed(2)} Mad</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>{selectedOrder.shipping === 0 ? 'Free' : `${selectedOrder.shipping.toFixed(2)} Mad`}</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-2 text-sm font-bold text-gray-900">
                <span>Total</span>
                <span>{selectedOrder.total.toFixed(2)} Mad</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="mt-5 w-full cursor-pointer rounded-xl bg-gray-100 py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        </div>
      )}
      {selectedBackendOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setSelectedBackendOrder(null)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="backend-order-details-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <h2 id="backend-order-details-title" className="text-xl font-bold text-gray-900">Order #{selectedBackendOrder.id}</h2>
                <p className="text-xs text-gray-500">
                  {selectedBackendOrder.store?.name ?? 'Store'} · {formatOrderDate(selectedBackendOrder.created_at)}
                </p>
              </div>
              <button type="button" aria-label="Close order details" onClick={() => setSelectedBackendOrder(null)} className="text-gray-500">
                <X size={18} />
              </button>
            </div>
            <div className="my-4 space-y-3">
              {(selectedBackendOrder.order_items ?? selectedBackendOrder.orderItems ?? []).map((item, index) => (
                <div key={`${item.product_variant_id}-${index}`} className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{item.variant?.product?.name ?? `Product #${item.product_id}`}</p>
                    {item.variant?.option_value && <p className="text-xs text-gray-500">{item.variant.option_name}: {item.variant.option_value}</p>}
                    <p className="text-xs text-gray-500">Quantity: {item.quantity}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {selectedBackendOrder.status === 'completed' && (
                      <Link
                        to={`/product/${item.product_id}`}
                        onClick={() => setSelectedBackendOrder(null)}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Rate product
                      </Link>
                    )}
                    <span className="text-sm font-bold">{Number(item.total).toFixed(2)} MAD</span>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-sm font-bold text-right">Total: {Number(selectedBackendOrder.total).toFixed(2)} MAD</p>
            <p className="mt-2 text-right text-xs text-gray-600">
              Payment: {selectedBackendOrder.payments?.[0]
                ? `${selectedBackendOrder.payments[0].provider.toUpperCase()} · ${selectedBackendOrder.payments[0].status}`
                : 'No payment record'}
            </p>
            {cancelError && <p role="alert" className="mt-3 text-right text-xs text-rose-600">{cancelError}</p>}
            <div className="mt-4 flex justify-end gap-2">
              {(selectedBackendOrder.status === 'processing' || selectedBackendOrder.status === 'shipped') && (
                <button
                  type="button"
                  disabled={completingOrder || cancellingOrder}
                  onClick={() => void handleCompleteBackendOrder()}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {completingOrder ? 'Completing...' : 'Mark as completed'}
                </button>
              )}
              {selectedBackendOrder.status === 'processing' && (
                <button
                  type="button"
                  disabled={cancellingOrder || completingOrder}
                  onClick={() => void handleCancelBackendOrder()}
                  className="rounded-xl border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-700 disabled:opacity-50"
                >
                  {cancellingOrder ? 'Cancelling...' : 'Cancel order'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedBackendOrder(null)}
                className="rounded-xl bg-gray-100 px-4 py-2 text-xs font-semibold text-gray-800 hover:bg-gray-200"
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default Orders;
