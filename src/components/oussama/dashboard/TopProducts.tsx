import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import productPlaceholder from '../../../assets/placeholders/product.svg';
import type { Order, Product } from '../../../services/oussama/types';

type Props = {
  products: Product[];
  orders: Order[];
};

export default function TopProducts({ products, orders }: Props) {
  // Count how many units of each product were sold
  const getSoldCount = (productId: string) => {
    let count = 0;
    for (const order of orders) {
      if (order.status === 'cancelled') continue;
      for (const item of order.items) {
        if (item.productId === productId) {
          count += item.qty;
        }
      }
    }
    return count;
  };

  const topList = [...products]
    .map((product) => {
      const sold = getSoldCount(product.id);
      return {
        product,
        sold,
        revenue: sold > 0 ? sold * product.price : product.price,
      };
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 4);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-gray-900">Top Products</h3>
          <p className="text-xs font-medium text-gray-500 mt-0.5">Best sellers in your store</p>
        </div>
        <Link
          to="/seller/products"
          className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
        >
          View all <ArrowRight size={13} />
        </Link>
      </div>

      <div className="space-y-3">
        {topList.map(({ product, sold, revenue }) => (
          <div
            key={product.id}
            className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-gray-100"
          >
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={product.image}
                alt={product.name}
                className="w-11 h-11 rounded-lg object-cover border border-gray-200 shrink-0"
                onError={(e) => {
                  e.currentTarget.src = productPlaceholder;
                }}
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-gray-900 truncate">{product.name}</p>
                <p className="text-xs text-gray-500 font-medium">
                  {sold} sold · {product.stock} in stock
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="text-sm font-bold text-gray-900">{revenue} Mad</p>
              <p className="text-[0.65rem] text-gray-400">{product.price} Mad / unit</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
