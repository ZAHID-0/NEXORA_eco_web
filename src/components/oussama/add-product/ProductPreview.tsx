import { Heart, ShoppingBag } from 'lucide-react';
import productPlaceholder from '../../../assets/placeholders/product.svg';

interface ProductPreviewProps {
  name: string;
  category: string;
  price: number;
  oldPrice: number | null;
  stock: number;
  image: string;
  description: string;
  colors: string[];
  label: string;
  storeName: string;
  isEditing: boolean;
  onSaveDraft: () => void;
  onPublish: () => void;
}

export default function ProductPreview({
  name,
  category,
  price,
  oldPrice,
  stock,
  image,
  description,
  colors,
  label,
  storeName,
  isEditing,
  onSaveDraft,
  onPublish,
}: ProductPreviewProps) {
  const discount =
    oldPrice && oldPrice > price && price > 0
      ? Math.round(((oldPrice - price) / oldPrice) * 100)
      : null;

  return (
    <div className="space-y-4 sticky top-22">
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Live preview</p>
          <span className="text-[0.7rem] font-semibold text-gray-500">{storeName}</span>
        </div>

        <div className="bg-background rounded-xl p-4 border border-gray-100">
          <div className="bg-white rounded-lg overflow-hidden border border-gray-200 relative">
            <div className="relative">
              <img
                src={image || productPlaceholder}
                alt={name || 'Product preview'}
                className="h-44 w-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = productPlaceholder;
                }}
              />
              {label && (
                <span className="absolute top-3 left-3 text-[0.65rem] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700">
                  {label}
                </span>
              )}
              <span className="absolute top-3 right-3 bg-white rounded-full p-1.5 shadow-sm">
                <Heart size={15} className="text-gray-400" />
              </span>
            </div>

            <div className="p-4 space-y-2">
              <p className="text-xs font-semibold text-gray-400">{category || 'Category'}</p>
              <h4 className="font-bold text-gray-900 text-base truncate">
                {name.trim() || 'Untitled product'}
              </h4>
              <p className="text-xs text-gray-500 line-clamp-2">
                {description.trim() || 'Product description will appear here for shoppers.'}
              </p>

              <div className="flex items-center gap-2 pt-1">
                <span className="text-base font-bold text-gray-900">{price} Mad</span>
                {oldPrice && oldPrice > price && (
                  <span className="text-xs line-through text-gray-400 font-medium">
                    {oldPrice} Mad
                  </span>
                )}
                {discount !== null && (
                  <span className="text-[0.65rem] font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                    -{discount}%
                  </span>
                )}
              </div>

              {colors.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {colors.map((c) => (
                    <span
                      key={c}
                      className="text-[0.65rem] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              )}

              <div className="pt-2 flex items-center justify-between text-xs font-semibold">
                <span className={stock > 0 ? 'text-green-700' : 'text-red-600'}>
                  {stock > 0 ? `In stock (${stock})` : 'Out of stock'}
                </span>
                <span className="inline-flex items-center gap-1 text-primary font-bold">
                  <ShoppingBag size={13} /> Add to bag
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <button
            type="button"
            onClick={onSaveDraft}
            className="flex-1 h-10 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-700 cursor-pointer"
          >
            Save draft
          </button>
          <button
            type="button"
            onClick={onPublish}
            className="flex-1 h-10 rounded-lg bg-primary hover:bg-primary-dark text-xs font-bold text-white cursor-pointer"
          >
            {isEditing ? 'Update & Publish' : 'Publish product'}
          </button>
        </div>
      </div>
    </div>
  );
}
