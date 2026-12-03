import { Check, LockKeyhole } from 'lucide-react'
import users from '../../../data/manal/users.json'
import orders from '../../../data/oussama/orders.json'
import AccountSidebar from '../../../components/manal/common/AccountSidebar'
import PreviewHeader from '../../../components/manal/common/PreviewHeader'
import type { User } from '../../../types/manal'

function Account() {
  const user = users[0] as User
  const nameParts = user.name.split(' ')
  const activeOrdersCount = orders.filter(
    (order) => order.userId === user.id && ['in_transit', 'processing'].includes(order.status),
  ).length
  return (
    <div className="min-h-screen bg-background text-gray-800">
      <PreviewHeader user={user} />
      <div className="flex flex-col md:flex-row">
        <AccountSidebar activePage="profile" activeOrdersCount={activeOrdersCount} />

        <main className="min-w-0 flex-1 px-5 py-7 sm:px-8">
          <div className="mx-auto max-w-5xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">Your account</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">Personal details</h1>
            <p className="mt-1 text-sm text-gray-500">View your sample account information and saved addresses.</p>

            <div className="mt-6 grid items-start gap-4 xl:grid-cols-[1.4fr_0.9fr]">
              <div className="space-y-4">
                <section className="rounded-2xl border border-gray-200 bg-white p-5">
                  <h2 className="font-bold text-gray-900">Profile information</h2>
                  <p className="mt-0.5 text-xs text-gray-500">Sample details from the frontend data file. Editing will be available with the backend.</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <label className="space-y-1.5 text-xs font-semibold text-gray-800">
                      First name
                      <input name="firstName" value={nameParts[0]} readOnly className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm font-normal outline-none" />
                    </label>
                    <label className="space-y-1.5 text-xs font-semibold text-gray-800">
                      Last name
                      <input name="lastName" value={nameParts.slice(1).join(' ')} readOnly className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm font-normal outline-none" />
                    </label>
                    <label className="space-y-1.5 text-xs font-semibold text-gray-800">
                      Email address
                      <input name="email" type="email" value={user.email} readOnly className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm font-normal outline-none" />
                    </label>
                    <label className="space-y-1.5 text-xs font-semibold text-gray-800">
                      Phone number
                      <input name="phone" type="tel" value={user.phone} readOnly className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm font-normal outline-none" />
                    </label>
                  </div>
                </section>

                <section className="rounded-2xl border border-gray-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="font-bold text-gray-900">Saved addresses</h2>
                      <p className="mt-0.5 text-xs text-gray-500">Sample addresses from the frontend data file.</p>
                    </div>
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
                  <p className="mt-0.5 text-xs text-gray-500">Security settings will be available when authentication is connected.</p>
                  <div className="mt-4 flex items-center justify-between border-b border-gray-100 pb-3">
                    <div><p className="text-xs font-semibold">Password</p><p className="mt-1 text-[11px] text-gray-500">Managed by the backend once connected.</p></div>
                  </div>
                  <div className="flex items-center justify-between pt-3">
                    <div className="flex items-center gap-2"><LockKeyhole size={15} className="text-gray-500" /><div><p className="text-xs font-semibold">Email</p><p className="mt-1 text-[11px] text-gray-500">{user.email}</p></div></div>
                    <span className="rounded-full bg-gray-100 px-2 py-1 text-[10px] font-semibold text-gray-600">Preview</span>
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
