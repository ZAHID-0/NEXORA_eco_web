// Import useState and FormEvent from React
import { useState, type FormEvent } from 'react';
// Import icons for profile and address actions
import { Info, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
// Import Link for navigating to login when no demo user is available
import { Link } from 'react-router-dom';
// Import the modal used to preview adding or editing a shipping address
import AddressModal from '../../../components/manal/account/AddressModal';
// Import the left navigation sidebar
import AccountSidebar from '../../../components/manal/common/AccountSidebar';
// Import the top header
import Header from '../../../components/manal/common/Header';
// Import read-only demo data (no frontend auth or CRUD mutations)
import { useDemoData } from '../../../contexts/data/DemoDataContext';
// Import Address type for UI display
import type { Address } from '../../../types/manal';

// Account page UI component (/account)
function Account() {
  // Read static demo user and orders (profile/address CRUD belongs in the backend)
  const { users, orders } = useDemoData();
  const user = users[0] ?? null;

  // UI state for profile form inputs
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  // Shows a UI-only notice when the user clicks Save changes
  const [savedNotice, setSavedNotice] = useState(false);
  // Shows a UI-only notice when address actions are clicked
  const [addressNotice, setAddressNotice] = useState('');

  // State for opening the Add/Edit Address modal preview
  const [modalOpen, setModalOpen] = useState(false);
  // Holds the address being previewed in edit mode, or null when adding
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  // Count active orders for the badge in the sidebar
  const activeOrdersCount = user
    ? orders.filter(
        (order) =>
          order.userId === user.id &&
          (order.status === 'in_transit' || order.status === 'processing'),
      ).length
    : 0;

  // If no user is signed in, show a prompt with a link to Sign In
  if (!user) {
    return (
      <div className="min-h-screen bg-background text-gray-800">
        <Header showTabs={false} />
        <main className="mx-auto max-w-xl px-5 py-12">
          <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
            <h1 className="text-xl font-bold text-gray-900">Sign in to view your account</h1>
            <p className="mt-1 text-xs text-gray-500">Manage your profile and saved addresses.</p>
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

  // Build up to 2 uppercase initials from the user's name for the avatar circle
  const initials = user.name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  // Show a UI-only notice on profile submit (backend handles saving)
  function handleSaveProfile(event: FormEvent) {
    event.preventDefault();
    setSavedNotice(true);
  }

  return (
    <div className="min-h-screen bg-background text-gray-800">
      {/* Top header without category tabs */}
      <Header showTabs={false} />

      <div className="flex flex-col md:flex-row">
        {/* Left account menu sidebar */}
        <AccountSidebar activePage="profile" activeOrdersCount={activeOrdersCount} />

        {/* Main page content */}
        <main className="min-w-0 flex-1 px-5 py-7 sm:px-8">
          <div className="mx-auto max-w-5xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
              Your account
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">Personal details</h1>
            <p className="mt-1 text-sm text-gray-500">
              Keep your profile and saved addresses up to date.
            </p>

            {/* Two-column layout: forms on the left, account overview card on the right */}
            <div className="mt-6 grid items-start gap-4 xl:grid-cols-[1.4fr_0.9fr]">
              <div className="space-y-4">
                {/* Profile edit form */}
                <form
                  onSubmit={handleSaveProfile}
                  className="rounded-2xl border border-gray-200 bg-white p-5"
                >
                  <h2 className="font-bold text-gray-900">Profile information</h2>
                  <p className="mt-0.5 text-xs text-gray-500">
                    Update your name and contact details.
                  </p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {/* Full name input */}
                    <label className="space-y-1.5 text-xs font-semibold text-gray-800 sm:col-span-2">
                      Full name
                      <input
                        value={name}
                        onChange={(event) => {
                          setName(event.target.value);
                          setSavedNotice(false);
                        }}
                        required
                        className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary"
                      />
                    </label>

                    {/* Email input */}
                    <label className="space-y-1.5 text-xs font-semibold text-gray-800">
                      Email address
                      <input
                        type="email"
                        value={email}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          setSavedNotice(false);
                        }}
                        required
                        className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary"
                      />
                    </label>

                    {/* Phone number input */}
                    <label className="space-y-1.5 text-xs font-semibold text-gray-800">
                      Phone number
                      <input
                        type="tel"
                        value={phone}
                        onChange={(event) => {
                          setPhone(event.target.value);
                          setSavedNotice(false);
                        }}
                        className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary"
                      />
                    </label>
                  </div>

                  {/* Save button and UI-only notice */}
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="cursor-pointer rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Save changes
                    </button>
                    {savedNotice && (
                      <span
                        role="status"
                        className="flex items-center gap-1 text-xs font-medium text-primary"
                      >
                        <Info size={14} /> UI preview only — updates will be handled by the backend
                      </span>
                    )}
                  </div>
                </form>

                {/* Saved addresses section */}
                <section className="rounded-2xl border border-gray-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="font-bold text-gray-900">Saved addresses</h2>
                      <p className="mt-0.5 text-xs text-gray-500">
                        Addresses available during checkout.
                      </p>
                    </div>
                    {/* Open modal to preview adding a new address */}
                    <button
                      type="button"
                      onClick={() => {
                        setAddressNotice('');
                        setEditingAddress(null);
                        setModalOpen(true);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:border-primary hover:text-primary"
                    >
                      <Plus size={14} /> Add address
                    </button>
                  </div>

                  {addressNotice && (
                    <p
                      role="status"
                      className="mt-3 flex items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-2 text-xs font-medium text-primary"
                    >
                      <Info size={14} /> {addressNotice}
                    </p>
                  )}

                  {/* Show empty state if there are no addresses yet */}
                  {user.addresses.length === 0 ? (
                    <div className="mt-4 rounded-xl border border-dashed border-gray-200 p-6 text-center text-xs text-gray-500">
                      <MapPin size={20} className="mx-auto mb-2 text-gray-400" />
                      No saved addresses yet.
                    </div>
                  ) : (
                    /* Render a grid of saved address cards */
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {user.addresses.map((address) => (
                        <article
                          key={address.id}
                          className={`rounded-xl p-3.5 ${
                            address.isDefault
                              ? 'border border-primary bg-blue-50/30'
                              : 'border border-gray-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold text-gray-900">{address.label}</h3>
                            {address.isDefault && (
                              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-primary">
                                Default
                              </span>
                            )}
                          </div>

                          <p className="mt-2 text-xs leading-5 text-gray-500">
                            {address.street}
                            <br />
                            {address.city}, {address.postalCode}
                            <br />
                            {address.country}
                          </p>

                          {/* Edit, Set Default, and Delete UI buttons */}
                          <div className="mt-3 flex items-center gap-3 text-[11px] font-semibold">
                            <button
                              type="button"
                              onClick={() => {
                                setAddressNotice('');
                                setEditingAddress(address);
                                setModalOpen(true);
                              }}
                              className="inline-flex cursor-pointer items-center gap-1 text-gray-600 hover:text-primary"
                            >
                              <Pencil size={11} /> Edit
                            </button>
                            {!address.isDefault && (
                              <button
                                type="button"
                                onClick={() =>
                                  setAddressNotice(
                                    'UI preview only — default address updates will be handled by the backend.',
                                  )
                                }
                                className="cursor-pointer text-primary hover:underline"
                              >
                                Set default
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setAddressNotice(
                                  'UI preview only — deleting addresses will be handled by the backend.',
                                )
                              }
                              className="ml-auto inline-flex cursor-pointer items-center gap-1 text-gray-400 hover:text-rose-600"
                            >
                              <Trash2 size={11} /> Delete
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              {/* Right-side account summary card */}
              <aside className="rounded-2xl border border-gray-200 bg-white p-5">
                <h2 className="font-bold text-gray-900">Account overview</h2>
                <div className="mt-3 flex items-center gap-3">
                  {/* Avatar initials badge */}
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-primary">
                    {initials}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                    <p className="text-xs capitalize text-gray-500">{user.role} account</p>
                  </div>
                </div>
                <div className="mt-4 border-t border-gray-100 pt-3 text-xs text-gray-500">
                  <p className="font-semibold text-gray-800">Signed-in email</p>
                  <p className="mt-0.5">{user.email}</p>
                </div>
              </aside>
            </div>
          </div>
        </main>
      </div>

      {/* Add/Edit Address modal preview */}
      {modalOpen && (
        <AddressModal
          key={editingAddress?.id ?? 'new'}
          addressToEdit={editingAddress}
          onClose={() => setModalOpen(false)}
          onSubmitPreview={() =>
            setAddressNotice(
              'UI preview only — saving addresses will be handled by the backend.',
            )
          }
        />
      )}
    </div>
  );
}

export default Account;
