import { Pencil, Trash2 } from 'lucide-react';
import productPlaceholder from '../../../assets/placeholders/product.svg';
import type { Product } from '../../../services/oussama/types';
import Table from '../common/Table';

type Props = {
  products: Product[];
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onToggleStatus: (product: Product) => void;
};

export default function ProductsTable({
  products,
  onEdit,
  onDelete,
  onToggleStatus,
}: Props) {
  const renderStockBadge = (stock: number) => {
    if (stock === 0) {
      return (
        <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700">
          Out of stock (0)
        </span>
      );
    }
    if (stock <= 10) {
      return (
        <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
          Low stock ({stock})
        </span>
      );
    }
    return <span className="text-xs font-semibold text-gray-700">{stock} in stock</span>;
  };

  return (
    <Table
      headers={['Product', 'Price', 'Stock', 'Status', 'Added', 'Actions']}
      isEmpty={products.length === 0}
      emptyText="No products match your search or filter."
    >
      {products.map((product) => (
        <tr key={product.id} className="hover:bg-gray-50">
          <td className="px-4 py-3.5">
            <div className="flex items-center gap-3 min-w-[200px]">
              <img
                src={product.image}
                alt={product.name}
                className="w-11 h-11 rounded-lg object-cover border border-gray-200 shrink-0"
                onError={(e) => {
                  e.currentTarget.src = productPlaceholder;
                }}
              />
              <div>
                <p className="font-bold text-gray-900">{product.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-gray-500">{product.category}</span>
                  {product.label && (
                    <span className="text-[0.65rem] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-primary">
                      {product.label}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </td>

          <td className="px-4 py-3.5">
            <span className="font-bold text-gray-900">{product.price} Mad</span>
            {product.oldPrice && (
              <span className="block text-xs line-through text-gray-400">
                {product.oldPrice} Mad
              </span>
            )}
          </td>

          <td className="px-4 py-3.5">{renderStockBadge(product.stock)}</td>

          <td className="px-4 py-3.5">
            <button
              type="button"
              onClick={() => onToggleStatus(product)}
              className={`px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer ${
                product.status === 'active'
                  ? 'bg-green-100 text-green-700 hover:bg-green-200'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {product.status === 'active' ? 'Active' : 'Draft'}
            </button>
          </td>

          <td className="px-4 py-3.5 text-xs text-gray-500">{product.createdAt}</td>

          <td className="px-4 py-3.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onEdit(product)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:border-primary hover:text-primary cursor-pointer"
              >
                <Pencil size={13} /> Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(product)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 size={13} /> Delete
              </button>
            </div>
          </td>
        </tr>
      ))}
    </Table>
  );
}
