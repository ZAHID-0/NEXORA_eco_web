import { useState, type FormEvent } from 'react'
import { Check, LockKeyhole, MapPin, Pencil } from 'lucide-react'
import users from '../../../data/manal/users.json'
import orders from '../../../data/oussama/orders.json'
import AccountSidebar from '../../../components/manal/common/AccountSidebar'
import PreviewHeader from '../../../components/manal/common/PreviewHeader'

function Account() {
  const user = users[0]
  const nameParts = user.name.split(' ')
  const activeOrdersCount = orders.filter(
    (order) => order.userId === user.id && ['in_transit', 'processing'].includes(order.status),
  ).length
  const [saved, setSaved] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaved(true)
  }

  return (
    <div className="min-h-screen bg-background text-gray-800">
      <PreviewHeader userName={user.name} />
      <div className="flex flex-col md:flex-row">
        <AccountSidebar activePage="profile" activeOrdersCount={activeOrdersCount} />

        <main className="min-w-0 flex-1 px-5 py-7 sm:px-8">
          <div className="mx-auto max-w-5xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">Your account</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">Personal details</h1>
            <p className="mt-1 text-sm text-gray-500">Keep your account information and addresses up to date.</p>

            <div className="mt-6 grid items-start gap-4 xl:grid-cols-[1.4fr_0.9fr]">
              <div className="space-y-4">
                <form onSubmit={handleSubmit} className="rounded-2xl border border-gray-200 bg-white p-5">
                  <h2 className="font-bold text-gray-900">Profile information</h2>
                  <p className="mt-0.5 text-xs text-gray-500">The details associated with your account.</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <label className="space-y-1.5 text-xs font-semibold text-gray-800">
                      First name
                      <input name="firstName" defaultValue={nameParts[0]} className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary" />
                    </label>
                    <label className="space-y-1.5 text-xs font-semibold text-gray-800">
                      Last name
                      <input name="lastName" defaultValue={nameParts.slice(1).join(' ')} className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary" />
                    </label>
                    <label className="space-y-1.5 text-xs font-semibold text-gray-800">
                      Email address
                      <input name="email" type="email" defaultValue={user.email} className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary" />
                    </label>
                    <label className="space-y-1.5 text-xs font-semibold text-gray-800">
                      Phone number
                      <input name="phone" type="tel" defaultValue={user.phone} className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary" />
                    </label>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <button type="submit" className="rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700">Save changes</button>
                    {saved && <span role="status" className="flex items-center gap-1 text-xs text-emerald-700"><Check size={14} /> Changes saved</span>}
                  </div>
                </form>

                <section className="rounded-2xl border border-gray-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="font-bold text-gray-900">Saved addresses</h2>
                      <p className="mt-0.5 text-xs text-gray-500">Choose where your orders should find you.</p>
                    </div>
                    <button type="button" className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700">
                      <MapPin size={14} /> Add address
                    </button>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {user.addresses.map((address) => (
                      <article key={address.id} className={`rounded-xl p-3.5 ${address.isDefault ? 'border border-primary bg-blue-50/30' : 'border border-gray-200'}`}>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-bold text-gray-900">{address.label}</h3>
                          {address.isDefault && <span className="rounded-full bg-blue-100 px-2 py-1 text-[10px] font-semibold text-primary"><Check size={10} className="mr-1 inline" />Default</span>}
                        </div>
                        <p className="mt-2 text-xs leading-5 text-gray-500">
                          {address.street}<br />{address.city}, {address.postalCode}<br />{address.country}
                        </p>
                        <div className="mt-3 flex gap-2">
                          {!address.isDefault && <button type="button" className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-[11px] font-semibold">Set as default</button>}
                          <button type="button" className="flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-[11px] font-semibold"><Pencil size={11} /> Edit</button>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              </div>

              <aside className="space-y-4">
                <section className="rounded-2xl border border-gray-200 bg-white p-5">
                  <h2 className="font-bold text-gray-900">Profile photo</h2>
                  <div className="mt-3 flex items-center gap-3">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-primary">
                      {nameParts.map((part) => part[0]).slice(0, 2).join('').toUpperCase()}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-500">Nexora member</p>
                    </div>
                  </div>
                </section>
                <section className="rounded-2xl border border-gray-200 bg-white p-5">
                  <h2 className="font-bold text-gray-900">Account security</h2>
                  <p className="mt-0.5 text-xs text-gray-500">Manage how you access Nexora.</p>
                  <div className="mt-4 flex items-center justify-between border-b border-gray-100 pb-3">
                    <div><p className="text-xs font-semibold">Password</p><p className="mt-1 text-[11px] text-gray-500">Manage your sign-in details</p></div>
                    <button type="button" className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold">Update</button>
                  </div>
                  <div className="flex items-center justify-between pt-3">
                    <div className="flex items-center gap-2"><LockKeyhole size={15} className="text-gray-500" /><div><p className="text-xs font-semibold">Email verified</p><p className="mt-1 text-[11px] text-gray-500">{user.email}</p></div></div>
                    <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">Verified</span>
                  </div>
                </section>
              </aside>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default Account
