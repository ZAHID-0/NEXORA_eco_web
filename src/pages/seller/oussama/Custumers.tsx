import { useState } from 'react';
import { Download, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import Pagination from '../../../components/oussama/common/Pagination';
import SegmentedControl from '../../../components/oussama/common/SegmentedControl';
import SellerLayout from '../../../components/oussama/common/SellerLayout';
import CustomersTable from '../../../components/oussama/customers/CustomersTable';
import TopCities from '../../../components/oussama/customers/TopCities';
import {
  exportCustomersCsv,
  getSellerCustomers,
} from '../../../services/oussama/customerService';
import { getSellerStats } from '../../../services/oussama/statsService';
import { getSellerStore } from '../../../services/oussama/storeService';

export default function Custumers() {
  const store = getSellerStore();
  const allCustomers = getSellerCustomers(store.id);
  const stats = getSellerStats(store.id);

  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 6;

  const tabOptions = [
    { value: 'all', label: 'All', badge: allCustomers.length },
    {
      value: 'customer',
      label: 'Customers',
      badge: allCustomers.filter((c) => c.type === 'customer').length,
    },
    {
      value: 'follower',
      label: 'Followers',
      badge: allCustomers.filter((c) => c.type === 'follower').length,
    },
  ];

  const query = search.trim().toLowerCase();
  const filtered = allCustomers.filter((c) => {
    if (tab !== 'all' && c.type !== tab) return false;
    if (
      query &&
      !c.name.toLowerCase().includes(query) &&
      !c.email.toLowerCase().includes(query) &&
      !c.city.toLowerCase().includes(query)
    ) {
      return false;
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const shownCustomers = filtered.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.error('No records to export.');
      return;
    }
    exportCustomersCsv(filtered, 'nexora-customers.csv');
    toast.success(`Exported ${filtered.length} records to CSV`);
  };

  return (
    <SellerLayout
      title="Customers & followers"
      subtitle="See who buys from and follows your store, explore top cities, and export lists."
      actions={
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary hover:bg-primary-dark text-xs font-bold text-white cursor-pointer"
        >
          <Download size={15} />
          Export CSV
        </button>
      }
    >
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <div className="xl:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <SegmentedControl
              options={tabOptions}
              value={tab}
              onChange={(next) => {
                setTab(next);
                setPage(1);
              }}
            />

            <div className="relative sm:w-64">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search name, email or city..."
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-white border border-gray-200 text-xs outline-none focus:border-primary"
              />
            </div>
          </div>

          <CustomersTable customers={shownCustomers} />

          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
            totalItems={filtered.length}
            showingCount={shownCustomers.length}
          />
        </div>

        <div>
          <TopCities cities={stats.topCities} />
        </div>
      </div>
    </SellerLayout>
  );
}
