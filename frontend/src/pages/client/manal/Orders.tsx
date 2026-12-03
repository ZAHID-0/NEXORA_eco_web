import { useState } from 'react'
import { Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import users from '../../../data/manal/users.json'
import orders from '../../../data/oussama/orders.json'
import products from '../../../data/zahid/products.json'
import stores from '../../../data/zahid/stores.json'
import AccountSidebar from '../../../components/manal/common/AccountSidebar'
import PreviewHeader from '../../../components/manal/common/PreviewHeader'
import type { User } from '../../../types/manal'

const filters = [
  { value: 'all', label: 'All orders' },
  { value: 'in_transit', label: 'In transit' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]

function Orders() {
  const user = users[0] as User
  const [activeFilter, setActiveFilter] = useState('all')
  const [search, setSearch] = useState('')
  const userOrders = orders.filter((order) => order.userId === user.id)
  const activeOrdersCount = userOrders.filter(
    (order) => order.status === 'in_transit' || order.status === 'processing',
  ).length
  const visibleOrders = userOrders.filter((order) => {
    const matchesStatus = activeFilter === 'all' || order.status === activeFilter
    const storeName = stores.find((store) => store.id === order.storeId)?.name || ''
    const itemNames = order.items.map((item) => item.name).join(' ')
    const matchesSearch = `${order.id} ${storeName} ${itemNames}`.toLowerCase().includes(search.toLowerCase())
    return matchesStatus && matchesSearch
  })

  return (
    <div className="min-h-screen bg-background text-gray-800">
      <PreviewHeader user={user} />
      <div className="flex flex-col md:flex-row">
        <AccountSidebar activePage="orders" activeOrdersCount={activeOrdersCount} />

        <main className="min-w-0 flex-1 px-5 py-7 sm:px-8">
          <div className="mx-auto max-w-5xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">Your account</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">My orders</h1>
            <p className="mt-1 text-sm text-gray-500">Track your purchases from independent stores, all in one place.</p>

            <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
              <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                <div className="flex w-fit flex-wrap rounded-xl border border-gray-200 bg-gray-50 p-1">
                  {filters.map((filter) => (
                    <button
                      key={filter.value}
                      type="button"
                      onClick={() => setActiveFilter(filter.value)}
                      className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${activeFilter === filter.value ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
                <label className="relative w-full lg:max-w-xs">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search orders" className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-primary" />
                </label>
              </div>
              <p className="mt-4 text-xs text-gray-500">Showing <strong className="text-gray-800">{visibleOrders.length} orders</strong></p>

              <div className="mt-4 space-y-3">
                {visibleOrders.map((order) => {
                  const firstItem = order.items[0]
                  const product = products.find((entry) => entry.id === firstItem.productId)
                  const storeName = stores.find((store) => store.id === order.storeId)?.name || 'Independent store'
                  const statusLabel = filters.find((filter) => filter.value === order.status)?.label || order.status

                  return (
                    <article key={order.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-200 p-3 sm:flex-row sm:items-center sm:px-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <Link to={`/product/${firstItem.productId}`} aria-label={`View ${firstItem.name}`}>
                          <img src={product?.image || '/images/products/headphones.webp'} alt={product?.name || firstItem.name} className="h-16 w-16 shrink-0 rounded-xl bg-gray-100 object-cover" />
                        </Link>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-sm font-bold text-gray-900">{order.id}</h2>
                            <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${order.status === 'in_transit' ? 'bg-blue-50 text-primary' : order.status === 'cancelled' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-700'}`}>{statusLabel}</span>
                          </div>
                          <p className="mt-1 text-xs text-gray-500">
                            {new Date(`${order.date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            {' · '}{order.items.reduce((count, item) => count + item.qty, 0)} item(s) ·{' '}
                            <Link to={`/store/${order.storeId}`} className="hover:text-primary hover:underline">{storeName}</Link>
                          </p>
                          <Link to={`/product/${firstItem.productId}`} className="mt-1 block truncate text-xs font-medium text-gray-800 hover:text-primary">
                            {firstItem.name}
                          </Link>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-4 sm:block sm:text-right">
                        <p className="text-sm font-bold text-gray-900">${order.total.toFixed(2)}</p>
                        {order.status === 'cancelled' && <p className="mt-1 text-[11px] text-gray-500">Refunded</p>}
                      </div>
                    </article>
                  )
                })}
                {visibleOrders.length === 0 && (
                  <div className="rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-500">
                    <p>No orders match your search.</p>
                    <Link to="/shop" className="mt-2 inline-block font-semibold text-primary hover:underline">Browse products</Link>
                  </div>
                )}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}

export default Orders
