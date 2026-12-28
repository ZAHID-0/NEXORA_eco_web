import { useState } from 'react';
import { MapPin, Search, ShoppingBag, UserCheck, Users, X } from 'lucide-react';
import SellerLayout from '../../../components/oussama/SellerLayout';
import StatCard from '../../../components/oussama/StatCard';
import { SellerProvider } from '../../../contexts/oussama/SellerContext';
import { useSeller } from '../../../contexts/oussama/sellerStore';
import type { Customer, CustomerTypeFilter } from '../../../types/oussama';

function CustumersContent() {
  const { customers, orders, stats, customerDirectoryAvailable } = useSeller();

  const [typeFilter, setTypeFilter] = useState<CustomerTypeFilter>('all');
  const [cityFilter, setCityFilter] = useState<string>('All');
  const [search, setSearch] = useState<string>('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const cities = ['All', ...Array.from(new Set(customers.map((c) => c.city)))];

  const buyersCount = customers.filter((c) => c.type === 'customer').length;
  const followersCount = customers.filter((c) => c.type === 'follower').length;
  const totalCustomerSpend = customers.reduce((sum, c) => sum + c.totalSpent, 0);

  const filteredCustomers = customers.filter((customer) => {
    if (typeFilter !== 'all' && customer.type !== typeFilter) return false;
    if (cityFilter !== 'All' && customer.city !== cityFilter) return false;

    const q = search.trim().toLowerCase();
    if (
      q &&
      !customer.name.toLowerCase().includes(q) &&
      !customer.email.toLowerCase().includes(q) &&
      !customer.city.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  const customerOrders = selectedCustomer
    ? orders.filter((o) => o.customerId === selectedCustomer.id)
    : [];

  return (
    <SellerLayout currentPage="customers">
      {!customerDirectoryAvailable ? (
        <div role="status" className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          Customer and follower profiles are not available from the current backend services. This page cannot list or summarize people until a corresponding service is provided.
        </div>
      ) : (
      <div className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            Audience &amp; Loyalty
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
            Customers &amp; Followers
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            See who buys from your store, where they live, and their order history.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title="Total People"
            value={String(customers.length)}
            subtitle={`${buyersCount} buyers · ${followersCount} followers`}
            icon={<Users size={18} />}
          />
          <StatCard
            title="Repeat & Active Buyers"
            value={String(buyersCount)}
            subtitle="Customers with at least 1 order"
            icon={<UserCheck size={18} />}
          />
          <StatCard
            title="Customer Spend"
            value={`${totalCustomerSpend.toLocaleString()} Mad`}
            subtitle="Combined order volume"
            icon={<ShoppingBag size={18} />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-4">
            <div className="seller-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'all', label: `All (${customers.length})` },
                    { id: 'customer', label: `Customers (${buyersCount})` },
                    { id: 'follower', label: `Followers (${followersCount})` },
                  ] as { id: CustomerTypeFilter; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTypeFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                      typeFilter === tab.id
                        ? 'bg-primary text-white border-primary'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-primary'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:w-52">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name, email, city..."
                    className="w-full h-9 pl-8 pr-3 rounded-lg bg-gray-50 border border-gray-200 text-xs outline-none focus:border-primary"
                  />
                </div>

                <select
                  aria-label="Filter by city"
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  className="h-9 px-2.5 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 outline-none"
                >
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c === 'All' ? 'All Cities' : c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="seller-card overflow-hidden">
              <div className="seller-table-wrap">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-[0.7rem] font-bold uppercase text-gray-500">
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">City</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Orders</th>
                      <th className="py-3 px-4">Total Spent</th>
                      <th className="py-3 px-4 text-right">History</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {filteredCustomers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-gray-500">
                          No customers match your search.
                        </td>
                      </tr>
                    ) : (
                      filteredCustomers.map((customer) => {
                        const initials = customer.name
                          .split(' ')
                          .map((part) => part[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase();

                        return (
                          <tr key={customer.id} className="hover:bg-gray-50/70">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-primary-light text-primary font-bold flex items-center justify-center shrink-0">
                                  {initials}
                                </div>
                                <div>
                                  <p className="font-bold text-gray-900">{customer.name}</p>
                                  <p className="text-[0.7rem] text-gray-500">
                                    {customer.email}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 font-semibold text-gray-600">
                              {customer.city}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[0.7rem] font-bold ${
                                  customer.type === 'customer'
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-blue-100 text-blue-700'
                                }`}
                              >
                                {customer.type === 'customer' ? 'Customer' : 'Follower'}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-bold text-gray-900">
                              {customer.orders}
                            </td>
                            <td className="py-3 px-4 font-bold text-gray-900 whitespace-nowrap">
                              {customer.totalSpent} Mad
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => setSelectedCustomer(customer)}
                                className="text-xs font-bold text-primary hover:underline cursor-pointer"
                              >
                                Details
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {selectedCustomer && (
              <div className="seller-card p-5 space-y-3 border-primary/40">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">
                      {selectedCustomer.name}
                    </h3>
                    <p className="text-xs text-gray-500">
                      Joined {selectedCustomer.joinedAt} · {selectedCustomer.city}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCustomer(null)}
                    className="text-gray-400 hover:text-gray-700 cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="border-t border-gray-100 pt-3 space-y-2">
                  <p className="text-xs font-bold text-gray-700">
                    Orders ({customerOrders.length})
                  </p>
                  {customerOrders.length === 0 ? (
                    <p className="text-xs text-gray-500">
                      No orders placed yet (follower).
                    </p>
                  ) : (
                    customerOrders.map((order) => (
                      <div
                        key={order.id}
                        className="p-2.5 rounded-lg bg-gray-50 border border-gray-100 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between font-bold text-gray-900">
                          <span>{order.id}</span>
                          <span>{order.total} Mad</span>
                        </div>
                        <p className="text-gray-600">
                          {order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                        </p>
                        <p className="text-[0.7rem] text-gray-400">
                          {order.date} · {order.status.replace('_', ' ')}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            <div className="seller-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-gray-900">Top Cities</h2>
                  <p className="text-xs text-gray-500">Where most buyers order from</p>
                </div>
                <MapPin size={18} className="text-primary" />
              </div>

              <div className="space-y-3">
                {stats.topCities.map((entry) => (
                  <div key={entry.city} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-gray-700">{entry.city}</span>
                      <span className="font-bold text-gray-900">{entry.percent}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${entry.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      )}
    </SellerLayout>
  );
}

function Custumers() {
  return (
    <SellerProvider>
      <CustumersContent />
    </SellerProvider>
  );
}

export default Custumers;
