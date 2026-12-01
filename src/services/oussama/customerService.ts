import customersJson from '../../data/oussama/costumors.json';
import { CURRENT_STORE_ID } from './storeService';
import type { Customer } from './types';

// Get all customers and followers for this store (Later: GET /api/seller/customers)
export function getSellerCustomers(storeId: string = CURRENT_STORE_ID): Customer[] {
  const customers = customersJson as Customer[];
  return customers
    .filter((c) => c.storeId === storeId)
    .sort((a, b) => b.totalSpent - a.totalSpent);
}

// Build a CSV file from the customers list and download it
export function exportCustomersCsv(customers: Customer[], filename: string): void {
  const header = 'Name,Email,City,Type,Orders,Total Spent (Mad),Last Order';
  const lines = customers.map((c) =>
    [
      `"${c.name}"`,
      `"${c.email}"`,
      `"${c.city}"`,
      c.type,
      c.orders,
      c.totalSpent,
      c.lastOrder ?? 'None',
    ].join(',')
  );

  const csvText = [header, ...lines].join('\n');
  const file = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = filename;
  link.click();
}
