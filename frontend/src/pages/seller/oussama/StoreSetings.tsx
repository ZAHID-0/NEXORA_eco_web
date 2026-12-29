import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Eye, ImagePlus, Mail, MapPin, Phone, Truck } from 'lucide-react';
import storeBannerDefault from '../../../assets/backgrounds/store-banner-default.webp';
import storeLogoPlaceholder from '../../../assets/placeholders/store-logo.svg';
import SellerLayout from '../../../components/oussama/SellerLayout';
import { SellerProvider } from '../../../contexts/oussama/SellerContext';
import { useSeller } from '../../../contexts/oussama/sellerStore';
import { fetchBackendCategories } from '../../../services/manal/categoryService';
import { fetchBackendSellers } from '../../../services/manal/sellerService';
import {
  addStoreCategory,
  addStoreOwner,
  fetchStoreCategories,
  fetchStoreOwners,
  removeStoreCategory,
  removeStoreOwner,
} from '../../../services/manal/storeManagementService';
import type { StoreSettingsFormProps } from '../../../types/oussama';

const BRAND_COLORS = [
  '#2563EB',
  '#0F7A55',
  '#C2410C',
  '#DB2777',
  '#7C3AED',
  '#0369A1',
  '#475569',
];

function StoreManagementPanel({ storeId }: { storeId: string }) {
  const [categories, setCategories] = useState<{ Id_categories: number; name: string }[]>([]);
  const [assignedCategories, setAssignedCategories] = useState<{ Id_categories: number; name: string }[]>([]);
  const [sellers, setSellers] = useState<{ userId: number; name: string }[]>([]);
  const [owners, setOwners] = useState<{ user_id: number; name: string }[]>([]);
  const [principalOwnerId, setPrincipalOwnerId] = useState<number | null>(null);
  const [categoryId, setCategoryId] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!storeId) return undefined;
    let active = true;
    Promise.all([
      fetchBackendCategories(),
      fetchBackendSellers(),
      fetchStoreCategories(storeId),
      fetchStoreOwners(storeId),
    ])
      .then(([allCategories, allSellers, assigned, ownerData]) => {
        if (!active) return;
        setCategories(allCategories.map(({ Id_categories, name }) => ({ Id_categories, name })));
        setSellers(allSellers.flatMap((seller) => seller.user
          ? [{ userId: seller.user_id, name: seller.user.name }]
          : []));
        setAssignedCategories(assigned.categories);
        setOwners(ownerData.owners);
        setPrincipalOwnerId(ownerData.principal_owner_user_id);
        setError('');
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Store management details could not be loaded.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [storeId, reload]);

  function reloadManagementData() {
    setLoading(true);
    setReload((current) => current + 1);
  }

  async function assignCategory() {
    if (!categoryId) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await addStoreCategory(storeId, Number(categoryId));
      setNotice('Category assigned to this store.');
      reloadManagementData();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Could not assign category.');
    } finally {
      setSaving(false);
    }
  }

  async function removeCategory(id: number) {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await removeStoreCategory(storeId, id);
      setNotice('Category removed from this store.');
      reloadManagementData();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Could not remove category.');
    } finally {
      setSaving(false);
    }
  }

  async function addOwner() {
    if (!ownerId) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await addStoreOwner(storeId, Number(ownerId));
      setNotice('Seller added as a store owner.');
      reloadManagementData();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Could not add store owner.');
    } finally {
      setSaving(false);
    }
  }

  async function removeOwner(id: number) {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await removeStoreOwner(storeId, id);
      setNotice('Store owner removed.');
      reloadManagementData();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Could not remove store owner.');
    } finally {
      setSaving(false);
    }
  }

  if (!storeId) {
    return (
      <div className="seller-card p-5 text-sm text-gray-600">
        Create your store to assign categories and manage additional owners.
      </div>
    );
  }

  const availableCategories = categories.filter((category) =>
    !assignedCategories.some((assigned) => assigned.Id_categories === category.Id_categories),
  );
  const availableSellers = sellers.filter((seller) =>
    !owners.some((owner) => owner.user_id === seller.userId),
  );

  return (
    <section className="seller-card p-5 space-y-5">
      <div>
        <h2 className="text-sm font-bold text-gray-900">Store access and categories</h2>
        <p className="mt-1 text-xs text-gray-500">Manage this store's category assignments and seller co-owners.</p>
      </div>
      {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}
      {notice && <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">{notice}</p>}
      {loading ? (
        <p role="status" className="text-xs text-gray-500">Loading store access and categories...</p>
      ) : (
        <>
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-gray-800">Assigned categories</h3>
            <div className="flex flex-wrap gap-2">
              {assignedCategories.length ? assignedCategories.map((category) => (
                <span key={category.Id_categories} className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-800">
                  {category.name}
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void removeCategory(category.Id_categories)}
                    aria-label={`Remove ${category.name} category`}
                    className="font-bold disabled:opacity-50"
                  >
                    ×
                  </button>
                </span>
              )) : <p className="text-xs text-gray-500">No categories assigned.</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                aria-label="Category to assign"
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                className="min-w-48 rounded-lg border border-gray-200 px-3 py-2 text-xs"
              >
                <option value="">Select a category</option>
                {availableCategories.map((category) => (
                  <option key={category.Id_categories} value={category.Id_categories}>{category.name}</option>
                ))}
              </select>
              <button
                type="button"
                disabled={saving || !categoryId}
                onClick={() => void assignCategory()}
                className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                Assign category
              </button>
            </div>
          </div>
          <div className="space-y-3 border-t border-gray-100 pt-4">
            <h3 className="text-xs font-bold text-gray-800">Store owners</h3>
            <ul className="space-y-2">
              {owners.map((owner) => (
                <li key={owner.user_id} className="flex items-center justify-between gap-3 text-xs">
                  <span>{owner.name}{owner.user_id === principalOwnerId ? ' · Principal owner' : ''}</span>
                  {owner.user_id !== principalOwnerId && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void removeOwner(owner.user_id)}
                      className="font-semibold text-rose-600 underline disabled:opacity-50"
                    >
                      Remove
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              <select
                aria-label="Seller to add as store owner"
                value={ownerId}
                onChange={(event) => setOwnerId(event.target.value)}
                className="min-w-48 rounded-lg border border-gray-200 px-3 py-2 text-xs"
              >
                <option value="">Select a seller</option>
                {availableSellers.map((seller) => (
                  <option key={seller.userId} value={seller.userId}>{seller.name}</option>
                ))}
              </select>
              <button
                type="button"
                disabled={saving || !ownerId}
                onClick={() => void addOwner()}
                className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                Add co-owner
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function StoreSettingsForm({ store }: StoreSettingsFormProps) {
  const { updateStore } = useSeller();

  const [name, setName] = useState<string>(store.name);
  const [categoryId, setCategoryId] = useState<string>(store.categoryId ?? '');
  const [categories, setCategories] = useState<{ Id_categories: number; name: string; category_type: string }[]>([]);
  const [categoriesError, setCategoriesError] = useState('');
  const [city, setCity] = useState<string>(store.city);
  const [description, setDescription] = useState<string>(store.description);
  const [color, setColor] = useState<string>(store.color || '#2563EB');
  const [logo, setLogo] = useState<string>(store.logo);
  const [banner, setBanner] = useState<string>(store.banner);
  const [shipping, setShipping] = useState<string>(store.shipping);
  const [freeShippingOver, setFreeShippingOver] = useState<string>(
    store.freeShippingOver === undefined ? '' : String(store.freeShippingOver)
  );
  const [returnPolicy, setReturnPolicy] = useState<string>(store.returnPolicy ?? '');
  const [email, setEmail] = useState<string>(store.email ?? '');
  const [phone, setPhone] = useState<string>(store.phone ?? '');
  const [error, setError] = useState<string>('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetchBackendCategories()
      .then((rows) => {
        if (active) {
          setCategories(rows.filter((item) => item.category_type === 'store' || item.category_type === 'both'));
          setCategoriesError('');
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setCategoriesError(loadError instanceof Error ? loadError.message : 'Store categories could not be loaded.');
        }
      });
    return () => { active = false; };
  }, []);

  const handleImageUpload = (
    e: ChangeEvent<HTMLInputElement>,
    setter: (value: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setter(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Store name cannot be empty.');
      return;
    }
    if (!description.trim()) {
      setError('Please add a short store description.');
      return;
    }
    if (!city.trim()) {
      setError('Please enter the store city.');
      return;
    }
    if (!categoryId) {
      setError('Please select a store category.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      await updateStore({
      name: name.trim(),
      categoryId,
      city,
      description: description.trim(),
      color,
      logo: logo.trim(),
      banner: banner.trim(),
      shipping: shipping.trim(),
      freeShippingOver: freeShippingOver.trim() ? Number(freeShippingOver) : undefined,
      returnPolicy: returnPolicy.trim(),
      email: email.trim(),
      phone: phone.trim(),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            Store Configuration
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
            Store Settings
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Customize your store identity, branding, shipping rules, and contact info.
          </p>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-4 py-2.5 rounded-lg">
              {error}
            </div>
          )}

          <div className="seller-card p-6 space-y-4">
            <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
              1. Store Identity
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Store Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  City
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Store Category *
                </label>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm outline-none focus:border-primary"
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.Id_categories} value={category.Id_categories}>
                      {category.name}
                    </option>
                  ))}
                </select>
                {categoriesError && <p role="alert" className="mt-1 text-[11px] text-rose-600">{categoriesError}</p>}
                {!categoriesError && categories.length === 0 && (
                  <p className="mt-1 text-[11px] text-amber-700">No store categories are available.</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Store Bio / Description *
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 rounded-lg border border-gray-200 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>
          </div>

          <div className="seller-card p-6 space-y-4">
            <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
              2. Branding &amp; Visuals
            </h2>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-2">
                Store Accent Color
              </label>
              <div className="flex flex-wrap items-center gap-2.5">
                {BRAND_COLORS.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => setColor(swatch)}
                    title={swatch}
                    className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                      color.toLowerCase() === swatch.toLowerCase()
                        ? 'border-gray-900 ring-2 ring-offset-2 ring-primary'
                        : 'border-white shadow-xs'
                    }`}
                    style={{ backgroundColor: swatch }}
                  />
                ))}
                <input
                  type="color"
                  aria-label="Custom accent color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border border-gray-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Logo URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={logo}
                    onChange={(e) => setLogo(e.target.value)}
                    className="flex-1 h-9 px-3 rounded-lg border border-gray-200 text-xs outline-none focus:border-primary"
                  />
                  <label className="inline-flex items-center px-3 h-9 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:border-primary cursor-pointer">
                    <ImagePlus size={14} />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, setLogo)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Banner URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={banner}
                    onChange={(e) => setBanner(e.target.value)}
                    className="flex-1 h-9 px-3 rounded-lg border border-gray-200 text-xs outline-none focus:border-primary"
                  />
                  <label className="inline-flex items-center px-3 h-9 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:border-primary cursor-pointer">
                    <ImagePlus size={14} />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, setBanner)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
            <StoreManagementPanel storeId={store.id} />
          </div>

          <div className="seller-card p-6 space-y-4">
            <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
              3. Shipping &amp; Contact
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Shipping Estimate
                </label>
                <input
                  type="text"
                  value={shipping}
                  onChange={(e) => setShipping(e.target.value)}
                  placeholder="Enter your shipping policy"
                  className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Free Shipping Over (Mad)
                </label>
                <input
                  type="number"
                  min="0"
                  value={freeShippingOver}
                  onChange={(e) => setFreeShippingOver(e.target.value)}
                  placeholder="No threshold"
                  className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm outline-none focus:border-primary"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Return Policy
                </label>
                <input
                  type="text"
                  value={returnPolicy}
                  onChange={(e) => setReturnPolicy(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-gray-100">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-dark text-white text-xs font-bold cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Store Settings'}
              </button>
            </div>
          </div>
        </form>

        <div className="seller-card p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-gray-900">Storefront Preview</h2>
            <p className="text-xs text-gray-500">
              Live preview of your shop card on Nexora.
            </p>
          </div>

          <div className="bg-white rounded-xl overflow-hidden border border-gray-200 shadow-xs">
            <div className="relative">
              <img
                src={banner || storeBannerDefault}
                alt={name || 'Store banner'}
                className="h-28 w-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = storeBannerDefault;
                }}
              />
              <span
                className="absolute top-3 left-3 text-[0.65rem] font-bold px-2.5 py-0.5 rounded-full text-white"
                style={{ backgroundColor: color }}
              >
                Independent store
              </span>
            </div>

            <div className="relative px-4 pt-6 pb-4">
              <img
                src={logo || storeLogoPlaceholder}
                alt={name || 'Store logo'}
                className="w-12 h-12 rounded-xl object-cover border-2 border-white bg-white absolute -top-6 shadow-xs"
                onError={(e) => {
                  e.currentTarget.src = storeLogoPlaceholder;
                }}
              />

              <div className="mt-2 space-y-2">
                <div>
                  <h3 className="font-bold text-gray-900 text-base">
                    {name.trim() || 'Store Name'}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-3">
                    {description.trim() || 'Store description appears here.'}
                  </p>
                </div>

                <div className="flex items-center gap-4 text-xs font-semibold text-gray-500 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <Eye size={13} />
                    {store.visits} visits
                  </span>
                  {store.followers !== undefined && <span>{store.followers} followers</span>}
                </div>

                <div className="border-t border-gray-100 pt-3 space-y-1.5 text-xs text-gray-600">
                  <p className="flex items-center gap-2">
                    <MapPin size={13} className="text-gray-400" />
                    <span>{city}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Truck size={13} className="text-gray-400" />
                    <span>
                      {shipping || 'No shipping policy provided'}
                      {Number(freeShippingOver) > 0
                        ? ` · Free over ${freeShippingOver} Mad`
                        : ''}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail size={13} className="text-gray-400" />
                    <span className="truncate">{email}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone size={13} className="text-gray-400" />
                    <span>{phone}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StoreSetingsContent() {
  const { store, storeVersion } = useSeller();

  return (
    <SellerLayout currentPage="settings">
      <StoreSettingsForm key={storeVersion} store={store} />
    </SellerLayout>
  );
}

function StoreSetings() {
  return (
    <SellerProvider>
      <StoreSetingsContent />
    </SellerProvider>
  );
}

export default StoreSetings;
