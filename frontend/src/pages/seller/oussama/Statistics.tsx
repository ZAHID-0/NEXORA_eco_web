import { useState } from 'react';
import { DollarSign, Eye, ShoppingBag, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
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

const TRAFFIC_COLORS = ['#2563EB', '#0F7A55', '#F59E0B', '#7C3AED'];

function StatisticsContent() {
  const { stats, products, orders, analyticsAvailable } = useSeller();
  const [range, setRange] = useState<'30d' | '12m'>('12m');

  const chartData =
    range === '30d'
      ? stats.revenueLast30Days.map((value, index) => ({
          label: `Day ${index + 1}`,
          revenue: value,
        }))
      : stats.revenueLast12Months.map((item) => ({
          label: item.month,
          revenue: item.value,
        }));

  const maxFunnelValue = stats.funnel[0]?.value || 1;

  const productSalesMap: Record<string, { units: number; revenue: number }> = {};
  orders.forEach((order) => {
    if (order.status === 'cancelled') return;
    order.items.forEach((item) => {
      if (!productSalesMap[item.productId]) {
        productSalesMap[item.productId] = { units: 0, revenue: 0 };
      }
      productSalesMap[item.productId].units += item.qty;
      productSalesMap[item.productId].revenue += item.qty * item.price;
    });
  });

  return (
    <SellerLayout currentPage="statistics">
      {!analyticsAvailable ? (
        <div role="status" className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          Seller analytics are not provided by the available backend services. Revenue trends, traffic sources, conversion, and customer location metrics cannot be shown.
        </div>
      ) : (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              Store Analytics
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
              Statistics &amp; Insights
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Track revenue trends, traffic channels, and shopper conversion.
            </p>
          </div>

          <div className="inline-flex bg-white border border-gray-200 p-1 rounded-lg self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setRange('30d')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-md cursor-pointer ${
                range === '30d'
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Last 30 Days
            </button>
            <button
              type="button"
              onClick={() => setRange('12m')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-md cursor-pointer ${
                range === '12m'
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Last 12 Months
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Revenue"
            value={`${stats.kpis.revenue.value.toLocaleString()} Mad`}
            change={stats.kpis.revenue.change}
            icon={<DollarSign size={18} />}
          />
          <StatCard
            title="Orders"
            value={String(stats.kpis.orders.value)}
            change={stats.kpis.orders.change}
            icon={<ShoppingBag size={18} />}
          />
          <StatCard
            title="Visitors"
            value={stats.kpis.visitors.value.toLocaleString()}
            change={stats.kpis.visitors.change}
            icon={<Eye size={18} />}
          />
          <StatCard
            title="Conversion"
            value={`${stats.kpis.conversion.value}%`}
            change={stats.kpis.conversion.change}
            icon={<TrendingUp size={18} />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="seller-card p-5 lg:col-span-2">
            <div className="mb-4">
              <h2 className="text-base font-bold text-gray-900">
                Revenue Breakdown ({range === '30d' ? '30 Days' : '12 Months'})
              </h2>
              <p className="text-xs text-gray-500">Sales volume in Moroccan Dirhams (Mad)</p>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 10, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                    interval={range === '30d' ? 4 : 0}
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
                  <Bar dataKey="revenue" name="Revenue (Mad)" fill="#2563EB" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="seller-card p-5 flex flex-col justify-between">
            <div>
              <h2 className="text-base font-bold text-gray-900">Order Status</h2>
              <p className="text-xs text-gray-500">Breakdown of orders by status</p>
            </div>

            {stats.trafficSources.length === 0 ? (
              <div className="my-auto py-12 text-center text-xs text-gray-500">
                No orders yet to visualize.
              </div>
            ) : (
            <>
            <div className="h-48 w-full my-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.trafficSources}
                    dataKey="percent"
                    nameKey="source"
                    innerRadius={45}
                    outerRadius={72}
                    paddingAngle={3}
                  >
                    {stats.trafficSources.map((entry, index) => (
                      <Cell
                        key={entry.source}
                        fill={TRAFFIC_COLORS[index % TRAFFIC_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2.5">
              {stats.trafficSources.map((item, index) => (
                <div key={item.source} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-semibold text-gray-700">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{
                          backgroundColor: TRAFFIC_COLORS[index % TRAFFIC_COLORS.length],
                        }}
                      />
                      {item.source}
                    </span>
                    <span className="font-bold text-gray-900">{item.percent}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${item.percent}%`,
                        backgroundColor: TRAFFIC_COLORS[index % TRAFFIC_COLORS.length],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
            </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="seller-card p-5 space-y-4">
            <div>
              <h2 className="text-base font-bold text-gray-900">Conversion Funnel</h2>
              <p className="text-xs text-gray-500">From store visit to completed purchase</p>
            </div>

            <div className="space-y-3.5">
              {stats.funnel.map((stage) => {
                const pct = Math.round((stage.value / maxFunnelValue) * 100);
                return (
                  <div key={stage.step} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-gray-700">{stage.step}</span>
                      <span className="font-bold text-gray-900">
                        {stage.value.toLocaleString()} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="seller-card p-5 lg:col-span-2">
            <div className="mb-4">
              <h2 className="text-base font-bold text-gray-900">Product Performance</h2>
              <p className="text-xs text-gray-500">
                Unit sales and revenue recorded in recent store orders
              </p>
            </div>

            <div className="seller-table-wrap">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-[0.7rem] font-bold uppercase text-gray-500">
                    <th className="py-2.5 pr-3">Product</th>
                    <th className="py-2.5 pr-3">Price</th>
                    <th className="py-2.5 pr-3">Units Sold</th>
                    <th className="py-2.5 pr-3">Order Revenue</th>
                    <th className="py-2.5">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs">
                  {products.map((product) => {
                    const perf = productSalesMap[product.id] ?? { units: 0, revenue: 0 };
                    return (
                      <tr key={product.id} className="hover:bg-gray-50/70">
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-9 h-9 rounded-lg object-cover border border-gray-200 shrink-0"
                              onError={(e) => {
                                e.currentTarget.src = productPlaceholder;
                              }}
                            />
                            <div>
                              <p className="font-bold text-gray-900">{product.name}</p>
                              <p className="text-[0.7rem] text-gray-400">
                                {product.category}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 pr-3 font-semibold text-gray-700">
                          {product.price} Mad
                        </td>
                        <td className="py-3 pr-3 font-bold text-gray-900">
                          {perf.units}
                        </td>
                        <td className="py-3 pr-3 font-bold text-primary">
                          {perf.revenue} Mad
                        </td>
                        <td className="py-3 text-gray-600">{product.stock} left</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      )}
    </SellerLayout>
  );
}

function Statistics() {
  return (
    <SellerProvider>
      <StatisticsContent />
    </SellerProvider>
  );
}

export default Statistics;
