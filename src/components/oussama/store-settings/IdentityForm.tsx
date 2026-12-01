import type { StoreSettings } from '../../../services/oussama/types';

const ALL_CATEGORIES = [
  'Tech',
  'Fashion',
  'Home',
  'Beauty',
  'Shoes',
  'Handmade',
  'Sports',
  'Stationery',
];

const CITIES = ['Casablanca', 'Rabat', 'Marrakech', 'Tangier', 'Fes', 'Agadir'];

type Props = {
  store: StoreSettings;
  onChange: (updates: Partial<StoreSettings>) => void;
};

export default function IdentityForm({ store, onChange }: Props) {
  const selectedCategories = store.categories ?? [store.category];

  const toggleCategoryTag = (cat: string) => {
    const exists = selectedCategories.includes(cat);
    const next = exists
      ? selectedCategories.filter((c) => c !== cat)
      : [...selectedCategories, cat];
    if (next.length === 0) return;
    onChange({
      categories: next,
      category: next[0],
    });
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
      <div>
        <h3 className="text-base font-bold text-gray-900">Store identity</h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Name, description, city, and categories shown across Nexora.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-gray-700">
            Store name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={store.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder="e.g. Lumen Audio"
            className="w-full h-10 px-3.5 rounded-lg border border-gray-200 text-sm text-gray-900 outline-none focus:border-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-gray-700">City</label>
          <select
            value={store.city}
            onChange={(e) => onChange({ city: e.target.value })}
            className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm text-gray-900 bg-white outline-none focus:border-primary"
          >
            {CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-gray-700">Description</label>
        <textarea
          rows={3}
          value={store.description}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="Tell shoppers what makes your store special..."
          className="w-full p-3.5 rounded-lg border border-gray-200 text-sm text-gray-900 outline-none focus:border-primary"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-bold text-gray-700">
          Store categories <span className="text-gray-400 font-medium">(first is primary)</span>
        </label>
        <div className="flex flex-wrap gap-2">
          {ALL_CATEGORIES.map((cat) => {
            const active = selectedCategories.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => toggleCategoryTag(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                  active
                    ? 'border-primary bg-primary-light/50 text-primary'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-gray-700">Shipping promise</label>
        <input
          type="text"
          value={store.shipping}
          onChange={(e) => onChange({ shipping: e.target.value })}
          placeholder="e.g. Ships in 2-3 days"
          className="w-full h-10 px-3.5 rounded-lg border border-gray-200 text-sm text-gray-900 outline-none focus:border-primary"
        />
      </div>
    </div>
  );
}
