import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { ArrowLeft, ImagePlus, Plus, X } from 'lucide-react';
import productPlaceholder from '../../../assets/placeholders/product.svg';
import SellerLayout from '../../../components/oussama/SellerLayout';
import { SellerProvider } from '../../../contexts/oussama/SellerContext';
import { useSeller } from '../../../contexts/oussama/sellerStore';
import { fetchBackendCategories } from '../../../services/manal/categoryService';
import type { ProductFormProps, ProductStatus } from '../../../types/oussama';

const LABELS = [
  'None',
  'New',
  'Bestseller',
  'Almost gone',
  'Small batch',
  'Member favorite',
  'Clean beauty',
];

const PRESET_COLORS = ['Black', 'White', 'Blue', 'Sand', 'Grey', 'Brown', 'Green'];

const SAMPLE_IMAGES = [
  { name: 'Headphones', url: '/images/products/headphones.webp' },
  { name: 'Earbuds', url: '/images/products/earbuds.webp' },
  { name: 'Speaker', url: '/images/products/speaker.webp' },
  { name: 'Backpack', url: '/images/products/backpack.webp' },
  { name: 'Lamp', url: '/images/products/lamp.webp' },
];

function AddProductForm({ editingProduct }: ProductFormProps) {
  const { setEditingProduct, addProduct, updateProduct, goToPage } = useSeller();

  const isEditMode = Boolean(editingProduct);

  const [name, setName] = useState<string>(editingProduct?.name ?? '');
  const [category, setCategory] = useState<string>(editingProduct?.category ?? '');
  const [description, setDescription] = useState<string>(
    editingProduct?.description ?? ''
  );
  const [price, setPrice] = useState<string>(
    editingProduct ? String(editingProduct.price) : ''
  );
  const [oldPrice, setOldPrice] = useState<string>(
    editingProduct?.oldPrice ? String(editingProduct.oldPrice) : ''
  );
  const [stock, setStock] = useState<string>(
    editingProduct ? String(editingProduct.stock) : ''
  );
  const [label, setLabel] = useState<string>(editingProduct?.label ?? 'None');
  const [status, setStatus] = useState<ProductStatus>(editingProduct?.status ?? 'active');
  const [colors, setColors] = useState<string[]>(editingProduct?.colors ?? []);
  const [customColor, setCustomColor] = useState<string>('');
  const [image, setImage] = useState<string>(editingProduct?.image ?? '');
  const [error, setError] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [categoriesError, setCategoriesError] = useState('');

  useEffect(() => {
    let active = true;
    fetchBackendCategories()
      .then((rows) => {
        if (active) setCategories(rows
          .filter((item) => item.category_type === 'product' || item.category_type === 'both')
          .map((item) => item.name));
      })
      .catch((loadError: unknown) => {
        if (active) {
          setCategoriesError(loadError instanceof Error ? loadError.message : 'Categories could not be loaded.');
        }
      });
    return () => { active = false; };
  }, []);

  const toggleColor = (color: string) => {
    setColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
  };

  const handleAddCustomColor = () => {
    const trimmed = customColor.trim();
    if (!trimmed) return;
    if (!colors.includes(trimmed)) {
      setColors((prev) => [...prev, trimmed]);
    }
    setCustomColor('');
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    const numericOldPrice = oldPrice.trim() ? Number(oldPrice) : null;
    const numericStock = Number(stock);

    if (!name.trim()) {
      setError('Please enter a product name.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Price must be greater than 0 Mad.');
      return;
    }
    if (numericOldPrice !== null && (!Number.isFinite(numericOldPrice) || numericOldPrice <= numericPrice)) {
      setError('Compare-at price should be higher than the selling price.');
      return;
    }
    if (!stock.trim() || !Number.isInteger(numericStock) || numericStock < 0) {
      setError('Enter a valid non-negative stock amount.');
      return;
    }
    if (colors.length === 0) {
      setError('Add at least one product option. The available service creates purchasable variants from these options.');
      return;
    }

    const payload = {
      name: name.trim(),
      category,
      description: description.trim(),
      price: numericPrice,
      oldPrice: numericOldPrice,
      stock: numericStock,
      label: label === 'None' ? null : label,
      status,
      colors,
      image: image.trim(),
    };

    setSaving(true);
    setError('');
    try {
      const succeeded = editingProduct
        ? await updateProduct(editingProduct.id, payload)
        : await addProduct(payload);
      if (!succeeded) return;
      setEditingProduct(null);
      goToPage('products');
    } finally {
      setSaving(false);
    }
  };

  const previewPrice = Number(price) || 0;
  const previewOldPrice = oldPrice.trim() ? Number(oldPrice) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              goToPage('products');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-primary mb-2 cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Back to Products</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            {isEditMode ? `Edit "${editingProduct?.name}"` : 'Add New Product'}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Fill in product details and check the live storefront card preview.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <form onSubmit={handleSubmit} className="seller-card p-6 lg:col-span-2 space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-4 py-2.5 rounded-lg">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Product Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Studio Wireless Headphones"
                className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Category *
              </label>
              <select
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm outline-none focus:border-primary"
              >
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {categoriesError && <p role="alert" className="mt-1 text-[11px] text-rose-600">{categoriesError}</p>}
              {!categoriesError && categories.length === 0 && (
                <p className="mt-1 text-[11px] text-amber-700">No product categories are available.</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Badge Label
              </label>
              <select
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm outline-none focus:border-primary"
              >
                {LABELS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe materials, dimensions, or what makes this item special..."
              className="w-full p-3 rounded-lg border border-gray-200 text-sm outline-none focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Price (Mad) *
              </label>
              <input
                type="number"
                min="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="99"
                className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Old Price (Mad)
              </label>
              <input
                type="number"
                min="0"
                value={oldPrice}
                onChange={(e) => setOldPrice(e.target.value)}
                placeholder="Optional"
                className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Stock Quantity *
              </label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">
              Available Colors
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {PRESET_COLORS.map((color) => {
                const selected = colors.includes(color);
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => toggleColor(color)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                      selected
                        ? 'bg-primary text-white border-primary'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-primary'
                    }`}
                  >
                    {color}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 max-w-xs">
              <input
                type="text"
                value={customColor}
                onChange={(e) => setCustomColor(e.target.value)}
                placeholder="Add custom color"
                className="flex-1 h-9 px-3 rounded-lg border border-gray-200 text-xs outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={handleAddCustomColor}
                className="h-9 px-3 rounded-lg border border-gray-200 text-xs font-bold text-gray-700 hover:border-primary hover:text-primary inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus size={13} />
                Add
              </button>
            </div>

            {colors.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {colors.map((c) => (
                  <span
                    key={c}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-gray-100 text-gray-700 text-[0.7rem] font-semibold"
                  >
                    {c}
                    <button
                      type="button"
                      onClick={() => toggleColor(c)}
                      className="text-gray-400 hover:text-gray-700 cursor-pointer"
                    >
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-bold text-gray-700">
              Product Photo
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="/images/products/headphones.webp"
                className="flex-1 h-10 px-3 rounded-lg border border-gray-200 text-xs outline-none focus:border-primary"
              />
              <label className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg border border-dashed border-primary text-primary text-xs font-bold hover:bg-primary-light/40 cursor-pointer shrink-0">
                <ImagePlus size={15} />
                <span>Upload Image</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[0.7rem] font-semibold text-gray-400">
                Quick sample:
              </span>
              {SAMPLE_IMAGES.map((sample) => (
                <button
                  key={sample.url}
                  type="button"
                  onClick={() => setImage(sample.url)}
                  className={`px-2.5 py-1 rounded text-[0.7rem] font-semibold border cursor-pointer ${
                    image === sample.url
                      ? 'border-primary text-primary bg-primary-light/40'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {sample.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">
              Visibility Status
            </label>
            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  checked={status === 'active'}
                  onChange={() => setStatus('active')}
                  className="accent-primary"
                />
                <span>Active (visible in store)</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  checked={status === 'draft'}
                  onChange={() => setStatus('draft')}
                  className="accent-primary"
                />
                <span>Draft (hidden)</span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                goToPage('products');
              }}
              className="px-4 py-2.5 rounded-lg border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-dark text-white text-xs font-bold cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? 'Saving...' : isEditMode ? 'Save Changes' : 'Publish Product'}
            </button>
          </div>
        </form>

        <div className="seller-card p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-gray-900">Live Card Preview</h2>
            <p className="text-xs text-gray-500">
              How shoppers will see this product.
            </p>
          </div>

          <div className="bg-background p-4 rounded-xl border border-gray-200">
            <div className="bg-white rounded-lg overflow-hidden border border-gray-200">
              <div className="relative">
                <img
                  src={image || productPlaceholder}
                  alt={name || 'Product preview'}
                  className="h-44 w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = productPlaceholder;
                  }}
                />
                {label !== 'None' && (
                  <span className="absolute top-3 left-3 text-[0.65rem] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700">
                    {label}
                  </span>
                )}
              </div>

              <div className="p-4 space-y-1.5">
                <p className="text-xs text-gray-400 font-semibold">{category}</p>
                <h3 className="font-bold text-gray-900 text-sm">
                  {name.trim() || 'Your Product Name'}
                </h3>
                <p className="text-xs text-gray-500 line-clamp-2">
                  {description.trim() || 'Your product description will appear here.'}
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-sm font-bold text-gray-900">
                    {previewPrice} Mad
                  </span>
                  {previewOldPrice !== null && previewOldPrice > 0 && (
                    <span className="text-xs line-through text-gray-400">
                      {previewOldPrice} Mad
                    </span>
                  )}
                </div>
                {colors.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {colors.map((c) => (
                      <span
                        key={c}
                        title={c}
                        className="w-3.5 h-3.5 rounded-full border border-gray-300 inline-block"
                        style={{ backgroundColor: c.toLowerCase() }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="text-xs text-gray-500 space-y-1 pt-1">
            <p>
              <span className="font-semibold text-gray-700">Status:</span>{' '}
              {status === 'active' ? 'Published' : 'Draft'}
            </p>
            <p>
              <span className="font-semibold text-gray-700">Inventory:</span>{' '}
              {Number(stock) || 0} unit(s)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddProductContent() {
  const { editingProduct } = useSeller();

  return (
    <SellerLayout currentPage="add-product">
      <AddProductForm key={editingProduct?.id ?? 'new'} editingProduct={editingProduct} />
    </SellerLayout>
  );
}

function AddProduct() {
  return (
    <SellerProvider>
      <AddProductContent />
    </SellerProvider>
  );
}

export default AddProduct;
