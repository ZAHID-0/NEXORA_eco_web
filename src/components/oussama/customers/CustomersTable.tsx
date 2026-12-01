import type { Customer } from '../../../services/oussama/types';
import Table from '../common/Table';

type Props = {
  customers: Customer[];
};

export default function CustomersTable({ customers }: Props) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <Table
      headers={['Customer', 'City', 'Type', 'Orders', 'Total spent', 'Last order']}
      isEmpty={customers.length === 0}
      emptyText="No customers found."
    >
      {customers.map((customer) => (
        <tr key={customer.id} className="hover:bg-gray-50">
          <td className="px-4 py-3.5">
            <div className="flex items-center gap-3 min-w-[190px]">
              <div className="w-9 h-9 rounded-full bg-primary-light text-primary font-bold text-xs flex items-center justify-center shrink-0">
                {getInitials(customer.name)}
              </div>
              <div>
                <p className="font-bold text-gray-900">{customer.name}</p>
                <p className="text-xs text-gray-500">{customer.email}</p>
              </div>
            </div>
          </td>
          <td className="px-4 py-3.5 text-xs font-semibold text-gray-700">{customer.city}</td>
          <td className="px-4 py-3.5">
            <span
              className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${
                customer.type === 'customer'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-purple-100 text-purple-700'
              }`}
            >
              {customer.type}
            </span>
          </td>
          <td className="px-4 py-3.5 font-semibold text-gray-800">{customer.orders}</td>
          <td className="px-4 py-3.5 font-bold text-gray-900">{customer.totalSpent} Mad</td>
          <td className="px-4 py-3.5 text-xs text-gray-500">
            {customer.lastOrder ?? 'Follower only'}
          </td>
        </tr>
      ))}
    </Table>
  );
}
