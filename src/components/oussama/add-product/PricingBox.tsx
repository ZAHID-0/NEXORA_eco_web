interface PricingBoxProps {
  price: number;
  oldPrice: number | null;
  stock: number;
  onPriceChange: (value: number) => void;
  onOldPriceChange: (value: number | null) => void;
  onStockChange: (value: number) => void;
}

export default function PricingBox({
  price,
  oldPrice,
  stock,
  onPriceChange,
  onOldPriceChange,
  onStockChange,
}: PricingBoxProps) {
  const discount =
    oldPrice && oldPrice > price && price > 0
      ? Math.round(((oldPrice - price) / oldPrice) * 100)
      : null;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-gray-900">Pricing & inventory</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Set retail price, optional discount, and available stock.
          </p>
        </div>
        {discount !== null && (
          <span className="px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold">
            {discount}% OFF
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-gray-700">
            Price (Mad) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            min={0}
            value={price}
            onChange={(e) => onPriceChange(Math.max(0, Number(e.target.value)))}
            className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm font-semibold text-gray-900 outline-none focus:border-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-gray-700">Compare-at price (Mad)</label>
          <input
            type="number"
            min={0}
            value={oldPrice ?? ''}
            placeholder="Optional"
            onChange={(e) => {
              const raw = e.target.value;
              onOldPriceChange(raw === '' ? null : Math.max(0, Number(raw)));
            }}
            className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm font-semibold text-gray-900 outline-none focus:border-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-gray-700">Stock quantity</label>
          <input
            type="number"
            min={0}
            value={stock}
            onChange={(e) => onStockChange(Math.max(0, Number(e.target.value)))}
            className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm font-semibold text-gray-900 outline-none focus:border-primary"
          />
          {stock > 0 && stock <= 10 && (
            <p className="text-[0.7rem] font-semibold text-amber-600">
              Low stock badge will appear in your catalog.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
