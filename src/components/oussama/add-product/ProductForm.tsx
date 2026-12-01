const CATEGORIES = [
  'Tech',
  'Fashion',
  'Home',
  'Beauty',
  'Shoes',
  'Handmade',
  'Sports',
  'Stationery',
  'Accessories',
];

const LABELS = ['', 'New', 'Bestseller', 'Almost gone', 'Small batch', 'Member favorite', 'Clean beauty'];

interface ProductFormProps {
  name: string;
  category: string;
  description: string;
  label: string;
  onChange: (field: 'name' | 'category' | 'description' | 'label', value: string) => void;
}

export default function ProductForm({
  name,
  category,
  description,
  label,
  onChange,
}: ProductFormProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
      <div>
        <h3 className="text-base font-bold text-gray-900">Product details</h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Give shoppers a clear title, category, and story.
        </p>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-gray-700">
          Product name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => onChange('name', e.target.value)}
          placeholder="e.g. Studio Headphones"
          className="w-full h-10 px-3.5 rounded-lg border border-gray-200 text-sm text-gray-900 outline-none focus:border-primary"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-gray-700">Category</label>
          <select
            value={category}
            onChange={(e) => onChange('category', e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm text-gray-900 bg-white outline-none focus:border-primary"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-gray-700">Badge / highlight</label>
          <select
            value={label}
            onChange={(e) => onChange('label', e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm text-gray-900 bg-white outline-none focus:border-primary"
          >
            {LABELS.map((item) => (
              <option key={item || 'none'} value={item}>
                {item || 'No badge'}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-gray-700">Description</label>
        <textarea
          rows={4}
          value={description}
          onChange={(e) => onChange('description', e.target.value)}
          placeholder="Materials, dimensions, battery life, or care notes..."
          className="w-full p-3.5 rounded-lg border border-gray-200 text-sm text-gray-900 outline-none focus:border-primary resize-y"
        />
      </div>
    </div>
  );
}
