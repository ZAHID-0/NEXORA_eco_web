import { useState } from 'react'
import { Heart, Minus, Plus, Trash2 } from 'lucide-react'
import products from '../../../data/zahid/products.json'
import stores from '../../../data/zahid/stores.json'
import users from '../../../data/manal/users.json'
import PreviewHeader from '../../../components/manal/common/PreviewHeader'
import AnnouncementBar from '../../../components/manal/common/AnnouncementBar'

const initialItems = Array.from(
  products.reduce((byStore, product) => {
    if (product.status === 'active' && !byStore.has(product.storeId)) {
      byStore.set(product.storeId, product)
    }
    return byStore
  }, new Map<string, (typeof products)[number]>()).values(),
).slice(0, 3).map((product) => ({ product, quantity: 1 }))

function Bag() {
  const user = users[0]
  const [items, setItems] = useState(initialItems)
  const itemCount = items.reduce((total, item) => total + item.quantity, 0)
  const subtotal = items.reduce((total, item) => total + item.product.price * item.quantity, 0)
  const shipping = items.length > 0 && subtotal < 75 ? 6 : 0
  const storeIds = [...new Set(items.map((item) => item.product.storeId))]

  function updateQuantity(productId: string, change: number) {
    setItems((current) => current
      .map((item) => item.product.id === productId
        ? { ...item, quantity: Math.max(1, item.quantity + change) }
        : item))
  }

  return (
    <div className="min-h-screen bg-background text-gray-800">
      <AnnouncementBar />
      <PreviewHeader userName={user.name} cartCount={itemCount} />
      <main className="mx-auto max-w-6xl px-5 py-5 sm:px-8">
        <p className="text-[11px] text-gray-500">Home <span className="px-1.5">/</span> <span className="font-semibold text-gray-800">Shopping bag</span></p>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">Your picks, in one place</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">Shopping bag <span className="text-base font-medium text-gray-500">({itemCount} items)</span></h1>
          </div>
          <p className="text-xs font-medium text-gray-600">✓ <span className="ml-1">Secure, independent shopping</span></p>
        </div>

        <div className="mt-5 grid items-start gap-4 lg:grid-cols-[1fr_320px]">
          <section className="space-y-4">
            {storeIds.map((storeId) => {
              const store = stores.find((entry) => entry.id === storeId)
              const storeItems = items.filter((item) => item.product.storeId === storeId)
              const storeSubtotal = storeItems.reduce((total, item) => total + item.product.price * item.quantity, 0)

              return (
                <article key={storeId} className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
                  <header className="flex items-center gap-2.5 border-b border-gray-100 px-4 py-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-[10px] font-bold text-primary">
                      {store?.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()}
                    </span>
                    <h2 className="text-xs font-bold text-gray-900">{store?.name}</h2>
                    <span className="text-[10px] text-gray-500">Independent shop</span>
                  </header>
                  <div className="divide-y divide-gray-100 px-4">
                    {storeItems.map(({ product, quantity }) => (
                      <div key={product.id} className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center">
                        <div className="flex min-w-0 items-center gap-3">
                          <img src={product.image} alt={product.name} className="h-14 w-14 shrink-0 rounded-xl bg-gray-100 object-cover" />
                          <div className="min-w-0">
                            <h3 className="truncate text-xs font-semibold text-gray-900">{product.name}</h3>
                            <p className="mt-1 text-[10px] text-gray-500">{product.colors[0] ? `Color: ${product.colors[0]} · ` : ''}{store?.shipping}</p>
                            <div className="mt-1.5 flex gap-3">
                              <button type="button" className="flex items-center gap-1 text-[10px] text-gray-500"><Heart size={11} /> Save for later</button>
                              <button type="button" onClick={() => setItems((current) => current.filter((item) => item.product.id !== product.id))} className="flex items-center gap-1 text-[10px] text-gray-500 hover:text-rose-600"><Trash2 size={11} /> Remove</button>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                          <div className="text-right">
                            <span className="text-xs font-bold text-gray-900">${(product.price * quantity).toFixed(2)}</span>
                            {product.oldPrice && <span className="ml-1.5 text-[10px] text-gray-400 line-through">${(product.oldPrice * quantity).toFixed(2)}</span>}
                          </div>
                          <div className="flex items-center overflow-hidden rounded-lg border border-gray-200">
                            <button type="button" aria-label="Decrease quantity" onClick={() => updateQuantity(product.id, -1)} className="grid h-7 w-7 place-items-center text-gray-600 hover:bg-gray-50"><Minus size={12} /></button>
                            <span className="w-7 text-center text-[11px]">{quantity}</span>
                            <button type="button" aria-label="Increase quantity" onClick={() => updateQuantity(product.id, 1)} className="grid h-7 w-7 place-items-center text-gray-600 hover:bg-gray-50"><Plus size={12} /></button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <footer className="flex justify-between border-t border-gray-100 bg-gray-50/50 px-4 py-2.5 text-[10px]">
                    <span className="text-gray-500">{store?.name} subtotal</span>
                    <span className="font-bold text-gray-900">${storeSubtotal.toFixed(2)}</span>
                  </footer>
                </article>
              )
            })}
            {items.length === 0 && <p className="rounded-2xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">Your shopping bag is empty.</p>}
          </section>

          <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-4">
            <h2 className="text-sm font-bold text-gray-900">Order summary</h2>
            <div className="mt-4 space-y-3 text-[11px]">
              <div className="flex justify-between"><span className="text-gray-500">Items subtotal</span><span>${subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Shipping</span><span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span></div>
              <div className="flex justify-between border-t border-gray-100 pt-3 text-xs font-bold"><span>Estimated total</span><span>${(subtotal + shipping).toFixed(2)}</span></div>
            </div>
            {items.length > 0 && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-[10px] font-medium text-emerald-700">✓ Free shipping on orders over $75</p>}
            <button type="button" disabled={items.length === 0} className="mt-4 w-full rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50">Continue to checkout <span className="ml-1">→</span></button>
            <p className="mt-2 text-center text-[9px] text-gray-400">Taxes and delivery calculated in checkout</p>
          </aside>
        </div>
      </main>
    </div>
  )
}

export default Bag
