import { useEffect, useState, type FormEvent } from 'react';
import { Check, Info, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import AddressModal from '../../../components/manal/account/AddressModal';
import AccountSidebar from '../../../components/manal/common/AccountSidebar';
import Header from '../../../components/manal/common/Header';
import { useDemoData } from '../../../contexts/data/DemoDataContext';
import {
  createAddress,
  deleteAddress,
  fetchAddresses,
  updateAddress,
} from '../../../services/oussama/addressService';
import { updateMe } from '../../../services/zahid/authService';
import { fetchBackendOrders } from '../../../services/zahid/orderService';
import { useAuthUser } from '../../../services/zahid/useAuthUser';
import type { Address } from '../../../types/manal';

function Account() {
  const { users, orders: demoOrders } = useDemoData();
  const { user, loading, isDemo, setUser } = useAuthUser();

  const [draft, setDraft] = useState<{
    userId: number;
    name: string;
    email: string;
    phone: string;
  } | null>(null);
  const name = draft && draft.userId === user?.id ? draft.name : (user?.name ?? '');
  const email = draft && draft.userId === user?.id ? draft.email : (user?.email ?? '');
  const phone = draft && draft.userId === user?.id ? draft.phone : (user?.phone ?? '');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [saveError, setSaveError] = useState('');
  const [addressNotice, setAddressNotice] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [backendOrdersCount, setBackendOrdersCount] = useState(0);
  const [backendAddresses, setBackendAddresses] = useState<Address[]>([]);
  const [addressesError, setAddressesError] = useState('');
  const [addressesOwnerId, setAddressesOwnerId] = useState<number | null>(null);
  const [addressAttempt, setAddressAttempt] = useState(0);

  useEffect(() => {
    if (!user || isDemo) return;
    let active = true;
    fetchBackendOrders()
      .then((rows) => {
        if (!active) return;
        setBackendOrdersCount(
          rows.filter((order) => order.status === 'processing' || order.status === 'in_transit' || order.status === 'shipped').length,
        );
      })
      .catch(() => {
        if (active) setBackendOrdersCount(0);
      });
    fetchAddresses()
      .then((rows) => {
        if (active) {
          setBackendAddresses(rows);
          setAddressesOwnerId(user.id);
          setAddressesError('');
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setAddressesOwnerId(user.id);
          setAddressesError(error instanceof Error ? error.message : 'Saved addresses could not be loaded.');
        }
      });
    return () => { active = false; };
  }, [user, isDemo, addressAttempt]);

  const demoUser = isDemo ? (users[0] ?? null) : null;
  const addresses: Address[] = isDemo
    ? (demoUser?.addresses ?? [])
    : addressesOwnerId === user?.id ? backendAddresses : [];
  const displayedAddressError = !isDemo && addressesOwnerId === user?.id ? addressesError : '';
  const addressesLoading = !isDemo && addressesOwnerId !== user?.id;
  const activeOrdersCount = isDemo
    ? demoOrders.filter(
      (order) => order.userId === demoUser?.id && (order.status === 'in_transit' || order.status === 'processing'),
    ).length
    : backendOrdersCount;

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-gray-800">
        <Header showTabs={false} />
        <main className="mx-auto max-w-xl px-5 py-12 text-center text-sm text-gray-500">
          Loading account...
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
            <h1 className="text-xl font-bold text-gray-900">Sign in to view your account</h1>
            <p className="mt-1 text-xs text-gray-500">Manage your profile and account details.</p>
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

  const initials = user.name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'U';

  async function handleSaveProfile(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setSavedNotice('');
    setSaveError('');
    try {
      const updated = await updateMe({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
      });
      setUser(updated);
      setDraft(null);
      setSavedNotice('Profile updated successfully.');
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveAddress(data: Omit<Address, 'id'>) {
    setAddressNotice('');
    const payload = {
      label: data.label,
      street: data.street,
      city: data.city,
      postal_code: data.postalCode,
      country: data.country,
      is_default: data.isDefault,
    };

    try {
      if (editingAddress) {
        await updateAddress(editingAddress.id, payload);
        setAddressNotice('Address updated.');
      } else {
        await createAddress(payload);
        setAddressNotice('Address saved.');
      }
      setBackendAddresses(await fetchAddresses());
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not save address.';
      setAddressNotice(message);
      throw error;
    }
  }

  async function handleSetDefault(id: string) {
    setAddressNotice('');
    try {
      await updateAddress(id, { is_default: true });
      setBackendAddresses(await fetchAddresses());
    } catch (error) {
      setAddressNotice(error instanceof Error ? error.message : 'Could not update default address.');
    }
  }

  async function handleDeleteAddress(id: string) {
    setAddressNotice('');
    try {
      await deleteAddress(id);
      setBackendAddresses((current) => current.filter((item) => item.id !== id));
    } catch (error) {
      setAddressNotice(error instanceof Error ? error.message : 'Could not delete address.');
    }
  }

  return (
    <div className="min-h-screen bg-background text-gray-800">
      <Header showTabs={false} />

      <div className="flex flex-col md:flex-row">
        <AccountSidebar activePage="profile" activeOrdersCount={activeOrdersCount} />

        <main className="min-w-0 flex-1 px-5 py-7 sm:px-8">
          <div className="mx-auto max-w-5xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
              Your account{isDemo ? ' · Demo data' : ''}
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">Personal details</h1>
            <p className="mt-1 text-sm text-gray-500">
              Keep your profile and saved addresses up to date.
            </p>

            <div className="mt-6 grid items-start gap-4 xl:grid-cols-[1.4fr_0.9fr]">
              <div className="space-y-4">
                <form
                  onSubmit={handleSaveProfile}
                  className="rounded-2xl border border-gray-200 bg-white p-5"
                >
                  <h2 className="font-bold text-gray-900">Profile information</h2>
                  <p className="mt-0.5 text-xs text-gray-500">
                    Update your name and contact details.
                  </p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <label className="space-y-1.5 text-xs font-semibold text-gray-800 sm:col-span-2">
                      Full name
                      <input
                        value={name}
                        onChange={(event) => {
                          setDraft({ userId: user.id, name: event.target.value, email, phone });
                          setSavedNotice('');
                        }}
                        required
                        className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary"
                      />
                    </label>

                    <label className="space-y-1.5 text-xs font-semibold text-gray-800">
                      Email address
                      <input
                        type="email"
                        value={email}
                        onChange={(event) => {
                          setDraft({ userId: user.id, name, email: event.target.value, phone });
                          setSavedNotice('');
                        }}
                        required
                        className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary"
                      />
                    </label>

                    <label className="space-y-1.5 text-xs font-semibold text-gray-800">
                      Phone number
                      <input
                        type="tel"
                        value={phone}
                        onChange={(event) => {
                          setDraft({ userId: user.id, name, email, phone: event.target.value });
                          setSavedNotice('');
                        }}
                        className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary"
                      />
                    </label>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={saving}
                      className="cursor-pointer rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      {saving ? 'Saving...' : 'Save changes'}
                    </button>
                    {savedNotice && (
                      <span role="status" className="flex items-center gap-1 text-xs font-medium text-emerald-700">
                        <Check size={14} /> {savedNotice}
                      </span>
                    )}
                    {saveError && (
                      <span role="alert" className="text-xs font-medium text-rose-600">
                        {saveError}
                      </span>
                    )}
                  </div>
                </form>

                <section className="rounded-2xl border border-gray-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="font-bold text-gray-900">Saved addresses</h2>
                      <p className="mt-0.5 text-xs text-gray-500">
                        Addresses available during checkout.
                      </p>
                    </div>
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

                  {addressesLoading ? (
                    <p role="status" className="mt-4 rounded-xl border border-gray-200 p-6 text-center text-xs text-gray-500">
                      Loading saved addresses...
                    </p>
                  ) : displayedAddressError ? (
                    <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
                      <p>{displayedAddressError}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setAddressesError('');
                          setAddressAttempt((attempt) => attempt + 1);
                        }}
                        className="mt-2 font-semibold underline"
                      >
                        Try again
                      </button>
                    </div>
                  ) : addresses.length === 0 ? (
                    <div className="mt-4 rounded-xl border border-dashed border-gray-200 p-6 text-center text-xs text-gray-500">
                      <MapPin size={20} className="mx-auto mb-2 text-gray-400" />
                      No saved addresses yet.
                    </div>
                  ) : (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {addresses.map((address) => (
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
                          <div className="mt-3 flex items-center gap-3 text-[11px] font-semibold">
                            <button
                              type="button"
                              onClick={() => { setAddressNotice(''); setEditingAddress(address); setModalOpen(true); }}
                              className="inline-flex cursor-pointer items-center gap-1 text-gray-600 hover:text-primary"
                            >
                              <Pencil size={11} /> Edit
                            </button>
                            {!address.isDefault && !isDemo && (
                              <button
                                type="button"
                                onClick={() => void handleSetDefault(address.id)}
                                className="cursor-pointer text-primary hover:underline"
                              >
                                Set default
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                if (isDemo) setAddressNotice('Demo addresses are read-only.');
                                else void handleDeleteAddress(address.id);
                              }}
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

              <aside className="rounded-2xl border border-gray-200 bg-white p-5">
                <h2 className="font-bold text-gray-900">Account overview</h2>
                <div className="mt-3 flex items-center gap-3">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-primary">
                    {initials}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                    <p className="text-xs capitalize text-gray-500">
                      {user.role ?? 'shopper'} account{isDemo ? ' · Demo' : ''}
                    </p>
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

      {modalOpen && (
        <AddressModal
          key={editingAddress?.id ?? 'new'}
          addressToEdit={editingAddress}
          onClose={() => setModalOpen(false)}
          onSave={isDemo ? undefined : handleSaveAddress}
        />
      )}
    </div>
  );
}

export default Account;
