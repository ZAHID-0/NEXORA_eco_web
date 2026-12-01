import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Customer, Order } from '../../../services/oussama/types';
import Table from '../common/Table';

type Props = {
  orders: Order[];
  customers: Customer[];
};

function getStatusBadgeClass(status: Order['status']) {
  if (status === 'delivered') return 'bg-green-100 text-green-700';
  if (status === 'in_transit') return 'bg-blue-100 text-blue-700';
  if (status === 'processing') return 'bg-amber-100 text-amber-700';
  return 'bg-red-100 text-red-700';
}

function getStatusLabel(status: Order['status']) {
  if (status === 'delivered') return 'Delivered';
  if (status === 'in_transit') return 'In transit';
  if (status === 'processing') return 'Processing';
  return 'Cancelled';
}

export default function RecentOrders({ orders, customers }: Props) {
  const recent = orders.slice(0, 5);

  const getCustomerName = (customerId: string | null) => {
    const found = customers.find((c) => c.id === customerId);
    return found ? found.name : 'Demo Shopper';
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-gray-900">Recent Orders</h3>
          <p className="text-xs font-medium text-gray-500">Latest activity from shoppers</p>
        </div>
        <Link
          to="/seller/customers"
          className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
        >
          View customers <ArrowRight size={13} />
        </Link>
      </div>

      <Table
        headers={['Order', 'Customer', 'Items', 'Date', 'Status', 'Total']}
        isEmpty={recent.length === 0}
        emptyText="No orders yet."
      >
        {recent.map((order) => {
          const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0);
          return (
            <tr key={order.id} className="hover:bg-gray-50">
              <td className="px-4 py-3.5 font-bold text-gray-900">{order.id}</td>
              <td className="px-4 py-3.5 font-medium text-gray-700">
                {getCustomerName(order.customerId)}
              </td>
              <td className="px-4 py-3.5 text-xs font-semibold text-gray-500">
                {itemCount} {itemCount === 1 ? 'item' : 'items'}
              </td>
              <td className="px-4 py-3.5 text-xs text-gray-500">{order.date}</td>
              <td className="px-4 py-3.5">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${getStatusBadgeClass(
                    order.status
                  )}`}
                >
                  {getStatusLabel(order.status)}
                </span>
              </td>
              <td className="px-4 py-3.5 font-bold text-gray-900">{order.total} Mad</td>
            </tr>
          );
        })}
      </Table>
    </div>
  );
}
