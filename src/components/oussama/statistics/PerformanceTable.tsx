import productPlaceholder from '../../../assets/placeholders/product.svg';
import type { ProductPerformance } from '../../../services/oussama/statsService';
import Table from '../common/Table';

type Props = {
  rows: ProductPerformance[];
};

export default function PerformanceTable({ rows }: Props) {
  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-base font-bold text-gray-900">Per-product performance</h3>
        <p className="text-xs text-gray-500">Views, orders, conversion rate, and revenue per item</p>
      </div>

      <Table
        headers={['Product', 'Views', 'Orders', 'Conversion', 'Stock', 'Revenue']}
        isEmpty={rows.length === 0}
        emptyText="No product analytics available yet."
      >
        {rows.map((row) => (
          <tr key={row.id} className="hover:bg-gray-50">
            <td className="px-4 py-3.5">
              <div className="flex items-center gap-3 min-w-[180px]">
                <img
                  src={row.image}
                  alt={row.name}
                  className="w-10 h-10 rounded-lg object-cover border border-gray-200 shrink-0"
                  onError={(e) => {
                    e.currentTarget.src = productPlaceholder;
                  }}
                />
                <div>
                  <p className="font-bold text-gray-900">{row.name}</p>
                  <p className="text-xs text-gray-500">{row.category}</p>
                </div>
              </div>
            </td>
            <td className="px-4 py-3.5 font-semibold text-gray-700">{row.views}</td>
            <td className="px-4 py-3.5 font-semibold text-gray-900">{row.orders}</td>
            <td className="px-4 py-3.5">
              <span className="inline-block px-2 py-0.5 rounded-full bg-blue-50 text-primary text-xs font-bold">
                {row.conversionRate}%
              </span>
            </td>
            <td className="px-4 py-3.5">
              <span
                className={`text-xs font-bold ${
                  row.stock === 0
                    ? 'text-red-600'
                    : row.stock <= 10
                    ? 'text-amber-600'
                    : 'text-gray-700'
                }`}
              >
                {row.stock}
              </span>
            </td>
            <td className="px-4 py-3.5 font-bold text-gray-900">{row.revenue} Mad</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
