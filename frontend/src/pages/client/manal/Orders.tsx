// Import useEffect and useState for filter tab, search query, and selected order modal
import { useEffect, useState } from 'react';
// Import Search and X (close) icons
import { Search, X } from 'lucide-react';
// Import Link for navigating to products, stores, or shop
import { Link } from 'react-router-dom';
// Import fallback image shown if a product image is missing
import productPlaceholder from '../../../assets/placeholders/product.svg';
// Import the left account sidebar
import AccountSidebar from '../../../components/manal/common/AccountSidebar';
// Import the top site header
import Header from '../../../components/manal/common/Header';
// Import DemoDataContext to read static demo user, orders, products, and stores
import { useDemoData } from '../../../contexts/data/DemoDataContext';
// Import TypeScript types for order filters and order items
import type { OrderFilterStatus } from '../../../types/manal';
import type { OrderStatus, SellerOrder } from '../../../types/oussama';

// Filter tabs shown above the orders list
const filterButtons: { id: OrderFilterStatus; label: string }[] = [
  { id: 'all', label: 'All orders' },
  { id: 'processing', label: 'Processing' },
  { id: 'in_transit', label: 'In transit' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' },
];

// Return a readable label and theme-safe badge color for each order status
function getStatusBadge(status: OrderStatus) {
  if (status === 'processing') return { label: 'Processing', style: 'bg-gray-100 text-gray-700' };
  if (status === 'in_transit') return { label: 'In transit', style: 'bg-blue-50 text-primary' };
  if (status === 'delivered') return { label: 'Delivered', style: 'bg-emerald-50 text-emerald-700' };
  return { label: 'Cancelled', style: 'bg-rose-50 text-rose-600' };
}

// Format an ISO date string (YYYY-MM-DD) for display
function formatOrderDate(date: string) {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Orders page UI component (/orders and /account/orders)
function Orders() {
  // Read static demo user, orders, products, and stores (no frontend auth or CRUD)
  const { users, orders, products, stores } = useDemoData();
  const user = users[0] ?? null;

  // Active status filter tab
  const [activeFilter, setActiveFilter] = useState<OrderFilterStatus>('all');
  // Search text entered by the user
  const [search, setSearch] = useState('');
  // Order currently open in the details popup (or null when closed)
  const [selectedOrder, setSelectedOrder] = useState<SellerOrder | null>(null);

  // Close the order details modal when pressing Escape
  useEffect(() => {
    if (!selectedOrder) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSelectedOrder(null);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedOrder]);

  // Count orders still being processed or delivered for the sidebar badge
  const activeOrdersCount = user
    ? orders.filter(
        (order) =>
          order.userId === user.id &&
          (order.status === 'in_transit' || order.status === 'processing'),
      ).length
    : 0;

  // Ask the user to sign in if no user is active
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

  // Find a store's display name by its ID
  function getStoreName(storeId: string) {
    const store = stores.find((s) => s.id === storeId);
    return store ? store.name : 'Independent store';
  }

  // Find a product's image URL by its ID (or return the placeholder)
  function getProductImage(productId: string) {
    const product = products.find((p) => p.id === productId);
    return product?.image || productPlaceholder;
  }

  // Keep only orders belonging to the signed-in user
  const userOrders = orders.filter((order) => order.userId === user.id);

  // Filter the user's orders by status tab and search text
  const visibleOrders = userOrders.filter((order) => {
    const matchesStatus = activeFilter === 'all' || order.status === activeFilter;
    const itemNames = order.items.map((item) => item.name).join(' ');
    const text = `${order.id} ${getStoreName(order.storeId)} ${itemNames}`.toLowerCase();
    return matchesStatus && text.includes(search.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-background text-gray-800">
      {/* Top header without category tabs */}
      <Header showTabs={false} />

      <div className="flex flex-col md:flex-row">
        {/* Account navigation sidebar */}
        <AccountSidebar activePage="orders" activeOrdersCount={activeOrdersCount} />

        {/* Main orders area */}
        <main className="min-w-0 flex-1 px-5 py-7 sm:px-8">
          <div className="mx-auto max-w-5xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
              Your account
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">My orders</h1>
            <p className="mt-1 text-sm text-gray-500">
              Track your purchases from independent stores, all in one place.
            </p>

            {/* White card containing tabs, search input, and order rows */}
            <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
              {/* Filter buttons + search bar */}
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

                {/* Search input */}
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

              {/* Count of matching orders */}
              <p className="mt-4 text-xs text-gray-500">
                Showing{' '}
                <strong className="text-gray-800">
                  {visibleOrders.length} {visibleOrders.length === 1 ? 'order' : 'orders'}
                </strong>
              </p>

              {/* Orders list */}
              <div className="mt-4 space-y-3">
                {visibleOrders.map((order) => {
                  const firstItem = order.items[0];
                  const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0);
                  const badge = getStatusBadge(order.status);

                  return (
                    <article
                      key={order.id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-200 p-4 sm:flex-row sm:items-center"
                    >
                      {/* Left side: product image and order summary */}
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
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${badge.style}`}
                            >
                              {badge.label}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-gray-500">
                            {formatOrderDate(order.date)} · {itemCount} {itemCount === 1 ? 'item' : 'items'} ·{' '}
                            <Link
                              to={`/store/${order.storeId}`}
                              className="hover:text-primary hover:underline"
                            >
                              {getStoreName(order.storeId)}
                            </Link>
                          </p>
                          <Link
                            to={`/product/${firstItem.productId}`}
                            className="mt-1 block truncate text-xs font-medium text-gray-800 hover:text-primary"
                          >
                            {firstItem.name}
                            {order.items.length > 1 && ` +${order.items.length - 1} more`}
                          </Link>
                        </div>
                      </div>

                      {/* Right side: total price and View details button */}
                      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                        <p className="text-sm font-bold text-gray-900">${order.total.toFixed(2)}</p>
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
                })}

                {/* Empty state when no orders match the filter/search */}
                {visibleOrders.length === 0 && (
                  <div className="rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-500">
                    <p>No orders match your search.</p>
                    <Link
                      to="/shop"
                      className="mt-2 inline-block font-semibold text-primary hover:underline"
                    >
                      Browse products
                    </Link>
                  </div>
                )}
              </div>
            </section>
          </div>
        </main>
      </div>

      {/* Order details modal popup */}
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

            {/* List of items inside the selected order */}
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
                  <span className="text-xs font-bold text-gray-900">
                    ${(item.price * item.qty).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Subtotal, shipping, and total breakdown */}
            <div className="space-y-2 rounded-2xl bg-gray-50 p-4 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>${selectedOrder.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>
                  {selectedOrder.shipping === 0 ? 'Free' : `$${selectedOrder.shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-2 text-sm font-bold text-gray-900">
                <span>Total</span>
                <span>${selectedOrder.total.toFixed(2)}</span>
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
    </div>
  );
}

export default Orders;
