import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  DollarSign,
  Eye,
  Package,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import productPlaceholder from '../../../assets/placeholders/product.svg';
import SellerLayout from '../../../components/oussama/SellerLayout';
import StatCard from '../../../components/oussama/StatCard';
import { SellerProvider } from '../../../contexts/oussama/SellerContext';
import { useSeller } from '../../../contexts/oussama/sellerStore';
import type { OrderStatus } from '../../../types/oussama';

const statusBadgeStyles: Record<OrderStatus, string> = {
  processing: 'bg-amber-100 text-amber-800',
  in_transit: 'bg-blue-100 text-blue-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

const statusTransitions: Record<OrderStatus, OrderStatus[]> = {
  processing: ['processing', 'in_transit', 'delivered', 'cancelled'],
  in_transit: ['in_transit', 'delivered'],
  delivered: ['delivered'],
  cancelled: ['cancelled'],
};

const statusLabels: Record<OrderStatus, string> = {
  processing: 'Processing',
  in_transit: 'In transit',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

function DashboardContent() {
  const {
    store,
    products,
    orders,
    customers,
    stats,
    analyticsAvailable,
    goToPage,
    setEditingProduct,
    updateOrderStatus,
  } = useSeller();

  const [chartMode, setChartMode] = useState<'30d' | '12m'>('30d');

  const chartData =
    chartMode === '30d'
      ? stats.revenueLast30Days.map((value, index) => ({
          label: `D${index + 1}`,
          value,
        }))
      : stats.revenueLast12Months.map((item) => ({
          label: item.month,
          value: item.value,
        }));

  const getCustomerName = (customerId: string | null) => {
    if (!customerId) return 'Guest Shopper';
    const found = customers.find((c) => c.id === customerId);
    return found ? found.name : 'Shopper';
  };

  const activeProductsCount = products.filter((p) => p.status === 'active').length;
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= 10).length;
  const recentOrders = [...orders].slice(0, 5);
  const topProducts = [...products].slice(0, 4);

  const checklist = [
    {
      label: 'Add your store name and description',
      done: Boolean(store.name.trim() && store.description.trim()),
      action: () => goToPage('settings'),
    },
    {
      label: 'Configure store logo & banner',
      done: Boolean(store.logo && store.banner),
      action: () => goToPage('settings'),
    },
    {
      label: 'Publish at least 3 active products',
      done: activeProductsCount >= 3,
      action: () => {
        setEditingProduct(null);
        goToPage('add-product');
      },
    },
    {
      label: 'Set shipping delivery note',
      done: Boolean(store.shipping.trim()),
      action: () => goToPage('settings'),
    },
  ];

  const completedSteps = checklist.filter((item) => item.done).length;

  return (
    <SellerLayout currentPage="dashboard">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-primary">
                Seller Dashboard
              </span>
              {store.id ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[0.7rem] font-bold bg-green-100 text-green-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-600" />
                  Store Live
                </span>
              ) : (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[0.7rem] font-bold text-amber-800">
                  Store setup required
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
              Welcome back, {store.name || 'Seller'}
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {store.id
                ? 'Here is how your shop is performing.'
                : 'Complete your store setup to start selling on Nexora.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => goToPage('products')}
              className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-xs font-bold text-gray-700 hover:border-primary hover:text-primary cursor-pointer"
            >
              Manage Products ({products.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                goToPage('add-product');
              }}
              className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-dark text-white text-xs font-bold cursor-pointer"
            >
              + New Product
            </button>
          </div>
        </div>

        {!store.id && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-sm text-blue-900">
            <div>
              <p className="font-bold">Set up your store to start selling</p>
              <p className="text-xs text-blue-800 mt-0.5">
                Add your store name, city, and description in Store Settings so shoppers can discover your products.
              </p>
            </div>
            <button
              type="button"
              onClick={() => goToPage('settings')}
              className="shrink-0 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary-dark cursor-pointer"
            >
              Create store
            </button>
          </div>
        )}

        {analyticsAvailable && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Revenue"
            value={`${stats.kpis.revenue.value.toLocaleString()} Mad`}
            change={stats.kpis.revenue.change}
            subtitle="From non-cancelled orders"
            icon={<DollarSign size={18} />}
          />
          <StatCard
            title="Total Orders"
            value={String(stats.kpis.orders.value)}
            change={stats.kpis.orders.change}
            subtitle={`${orders.filter((o) => o.status === 'processing').length} awaiting shipment`}
            icon={<ShoppingBag size={18} />}
          />
          <StatCard
            title="Store Visitors"
            value={stats.kpis.visitors.value.toLocaleString()}
            change={stats.kpis.visitors.change}
            subtitle={`${store.followers ?? 0} followers`}
            icon={<Eye size={18} />}
          />
          <StatCard
            title="Conversion Rate"
            value={`${stats.kpis.conversion.value}%`}
            change={stats.kpis.conversion.change}
            subtitle={`${lowStockCount} low-stock product(s)`}
            icon={<TrendingUp size={18} />}
          />
        </div>}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {analyticsAvailable ? (
            <>
          <div className="seller-card p-5 lg:col-span-2">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-gray-900">Revenue Overview</h2>
                <p className="text-xs text-gray-500">
                  {chartMode === '30d'
                    ? 'Daily sales revenue for the last 30 days'
                    : 'Monthly revenue over the last 12 months'}
                </p>
              </div>

              <div className="inline-flex bg-gray-100 p-1 rounded-lg self-start">
                <button
                  type="button"
                  onClick={() => setChartMode('30d')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    chartMode === '30d'
                      ? 'bg-white text-primary shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  30 Days
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('12m')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    chartMode === '12m'
                      ? 'bg-white text-primary shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  12 Months
                </button>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dashboardRevenueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                    interval={chartMode === '30d' ? 4 : 0}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '0.5rem',
                      borderColor: '#E5E7EB',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    name="Revenue (Mad)"
                    stroke="#2563EB"
                    strokeWidth={2}
                    fill="url(#dashboardRevenueFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="seller-card p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-gray-900">Store Setup</h2>
                <span className="text-xs font-bold text-primary">
                  {completedSteps}/{checklist.length} done
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Keep your storefront complete for shoppers.
              </p>

              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mt-3">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${(completedSteps / checklist.length) * 100}%` }}
                />
              </div>

              <ul className="mt-4 space-y-2.5">
                {checklist.map((item) => (
                  <li key={item.label}>
                    <button
                      type="button"
                      onClick={item.action}
                      className="w-full flex items-center justify-between gap-2 p-2.5 rounded-lg border border-gray-100 hover:border-primary/40 hover:bg-gray-50 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {item.done ? (
                          <CheckCircle2 size={16} className="text-green-600 shrink-0" />
                        ) : (
                          <Circle size={16} className="text-gray-300 shrink-0" />
                        )}
                        <span
                          className={`text-xs font-semibold truncate ${
                            item.done ? 'text-gray-500 line-through' : 'text-gray-800'
                          }`}
                        >
                          {item.label}
                        </span>
                      </div>
                      <ArrowRight size={13} className="text-gray-400 shrink-0" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => goToPage('statistics')}
              className="w-full py-2 rounded-lg bg-primary-light text-primary text-xs font-bold hover:bg-blue-100 cursor-pointer"
            >
              View Detailed Statistics
            </button>
          </div>
            </>
          ) : (
            <div className="seller-card p-5 text-sm text-gray-600 lg:col-span-3">
              Revenue charts and store setup checklist are not available from the current backend.
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="seller-card p-5 lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-gray-900">Recent Orders</h2>
                <p className="text-xs text-gray-500">
                  Update fulfillment status directly from your dashboard.
                </p>
              </div>
              <button
                type="button"
                onClick={() => goToPage('customers')}
                className="text-xs font-bold text-primary hover:underline cursor-pointer"
              >
                View Customers
              </button>
            </div>

            <div className="seller-table-wrap">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-[0.7rem] font-bold uppercase text-gray-500">
                    <th className="py-2.5 pr-3">Order</th>
                    <th className="py-2.5 pr-3">Customer</th>
                    <th className="py-2.5 pr-3">Items</th>
                    <th className="py-2.5 pr-3">Total</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs">
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50/70">
                      <td className="py-3 pr-3 font-bold text-gray-900">
                        <div>{order.id}</div>
                        <div className="text-[0.7rem] font-normal text-gray-400">
                          {order.date}
                        </div>
                      </td>
                      <td className="py-3 pr-3 font-semibold text-gray-700">
                        {getCustomerName(order.customerId)}
                      </td>
                      <td className="py-3 pr-3 text-gray-600">
                        {order.items.map((item) => `${item.qty}× ${item.name}`).join(', ')}
                      </td>
                      <td className="py-3 pr-3 font-bold text-gray-900 whitespace-nowrap">
                        {order.total} Mad
                      </td>
                      <td className="py-3">
                        <select
                          aria-label={`Order ${order.id} status`}
                          value={order.status}
                          onChange={(e) =>
                            updateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className={`rounded-full px-2.5 py-1 text-[0.7rem] font-bold border-0 outline-none cursor-pointer ${
                            statusBadgeStyles[order.status]
                          }`}
                        >
                          {statusTransitions[order.status].map((status) => (
                            <option key={status} value={status}>
                              {statusLabels[status]}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="seller-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-gray-900">Top Products</h2>
                <p className="text-xs text-gray-500">Inventory snapshot</p>
              </div>
              <button
                type="button"
                onClick={() => goToPage('products')}
                className="text-xs font-bold text-primary hover:underline cursor-pointer"
              >
                All ({products.length})
              </button>
            </div>

            {topProducts.length === 0 ? (
              <div className="text-center py-8 space-y-2">
                <Package size={28} className="mx-auto text-gray-300" />
                <p className="text-xs font-semibold text-gray-500">No products yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {topProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-lg border border-gray-100 hover:border-gray-200"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-11 h-11 rounded-lg object-cover border border-gray-200 shrink-0"
                        onError={(e) => {
                          e.currentTarget.src = productPlaceholder;
                        }}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-gray-900 truncate">
                          {product.name}
                        </p>
                        <p className="text-[0.7rem] text-gray-500">
                          {product.price} Mad ·{' '}
                          <span
                            className={
                              product.stock <= 10 ? 'text-orange-600 font-semibold' : ''
                            }
                          >
                            {product.stock} in stock
                          </span>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProduct(product);
                        goToPage('add-product');
                      }}
                      className="text-xs font-semibold text-primary hover:underline shrink-0 cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </SellerLayout>
  );
}

function Dashboard() {
  return (
    <SellerProvider>
      <DashboardContent />
    </SellerProvider>
  );
}

export default Dashboard;
