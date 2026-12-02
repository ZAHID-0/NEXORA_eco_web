import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Eye, ImagePlus, Mail, MapPin, Phone, Truck } from 'lucide-react';
import storeBannerDefault from '../../../assets/backgrounds/store-banner-default.webp';
import storeLogoPlaceholder from '../../../assets/placeholders/store-logo.svg';
import SellerLayout from '../../../components/oussama/SellerLayout';
import { SellerProvider } from '../../../contexts/oussama/SellerContext';
import { useSeller } from '../../../contexts/oussama/sellerStore';
import type { SellerStore } from '../../../contexts/oussama/sellerStore';

const STORE_CATEGORIES = [
  'Tech',
  'Fashion',
  'Home',
  'Beauty',
  'Shoes',
  'Handmade',
  'Sports',
  'Stationery',
];

const CITIES = ['Casablanca', 'Rabat', 'Marrakech', 'Fes', 'Tangier', 'Agadir'];

const BRAND_COLORS = [
  '#2563EB',
  '#0F7A55',
  '#C2410C',
  '#DB2777',
  '#7C3AED',
  '#0369A1',
  '#475569',
];

function StoreSettingsForm({ store }: { store: SellerStore }) {
  const { updateStore, resetDemoData } = useSeller();

  const [name, setName] = useState<string>(store.name);
  const [category, setCategory] = useState<string>(store.category);
  const [city, setCity] = useState<string>(store.city);
  const [description, setDescription] = useState<string>(store.description);
  const [color, setColor] = useState<string>(store.color || '#2563EB');
  const [logo, setLogo] = useState<string>(store.logo);
  const [banner, setBanner] = useState<string>(store.banner);
  const [shipping, setShipping] = useState<string>(store.shipping);
  const [freeShippingOver, setFreeShippingOver] = useState<string>(
    String(store.freeShippingOver ?? 300)
  );
  const [returnPolicy, setReturnPolicy] = useState<string>(
    store.returnPolicy ?? '14-day return policy on unopened items.'
  );
  const [email, setEmail] = useState<string>(store.email ?? 'contact@lumenaudio.test');
  const [phone, setPhone] = useState<string>(store.phone ?? '+212 600 000 002');
  const [error, setError] = useState<string>('');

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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Store name cannot be empty.');
      return;
    }
    if (!description.trim()) {
      setError('Please add a short store description.');
      return;
    }

    setError('');
    updateStore({
      name: name.trim(),
      category,
      city,
      description: description.trim(),
      color,
      logo: logo.trim() || '/images/stores/lumen-logo.webp',
      banner: banner.trim() || '/images/stores/lumen-banner.webp',
      shipping: shipping.trim() || 'Ships in 2-3 days',
      freeShippingOver: Number(freeShippingOver) || 0,
      returnPolicy: returnPolicy.trim(),
      email: email.trim(),
      phone: phone.trim(),
    });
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

        <button
          type="button"
          onClick={resetDemoData}
          className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-xs font-bold text-gray-600 hover:border-gray-300 self-start sm:self-auto cursor-pointer"
        >
          Restore Default Store
        </button>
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
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm outline-none focus:border-primary"
                >
                  {STORE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  City
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm outline-none focus:border-primary"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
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
                  placeholder="Ships in 2-3 days"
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
                className="px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-dark text-white text-xs font-bold cursor-pointer"
              >
                Save Store Settings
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
                {category}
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
                  <span>{store.followers} followers</span>
                </div>

                <div className="border-t border-gray-100 pt-3 space-y-1.5 text-xs text-gray-600">
                  <p className="flex items-center gap-2">
                    <MapPin size={13} className="text-gray-400" />
                    <span>{city}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Truck size={13} className="text-gray-400" />
                    <span>
                      {shipping || 'Ships in 2-3 days'}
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
