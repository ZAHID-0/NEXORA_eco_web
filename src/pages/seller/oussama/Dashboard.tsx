import { Link } from 'react-router-dom';
import { Palette, PlusCircle } from 'lucide-react';
import SellerLayout from '../../../components/oussama/common/SellerLayout';
import KpiRow from '../../../components/oussama/dashboard/KpiRow';
import RecentOrders from '../../../components/oussama/dashboard/RecentOrders';
import SalesChart from '../../../components/oussama/dashboard/SalesChart';
import SetupChecklist from '../../../components/oussama/dashboard/SetupChecklist';
import TopProducts from '../../../components/oussama/dashboard/TopProducts';
import { getSellerCustomers } from '../../../services/oussama/customerService';
import { getSellerOrders } from '../../../services/oussama/orderService';
import { getSellerProducts } from '../../../services/oussama/productService';
import { getSellerStats } from '../../../services/oussama/statsService';
import { getSellerStore } from '../../../services/oussama/storeService';

export default function Dashboard() {
  const store = getSellerStore();
  const products = getSellerProducts(store.id);
  const orders = getSellerOrders(store.id);
  const customers = getSellerCustomers(store.id);
  const stats = getSellerStats(store.id);

  return (
    <SellerLayout
      title={`Welcome back, ${store.name}`}
      subtitle="Here is how your store is performing across Nexora today."
      actions={
        <>
          <Link
            to="/seller/store"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-700"
          >
            <Palette size={15} />
            Customize store
          </Link>
          <Link
            to="/seller/products/new"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary hover:bg-primary-dark text-xs font-bold text-white"
          >
            <PlusCircle size={15} />
            Add product
          </Link>
        </>
      }
    >
      <KpiRow kpis={stats.kpis} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <SalesChart data={stats.revenueLast30Days} />
        </div>
        <div>
          <SetupChecklist store={store} products={products} />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <div className="xl:col-span-2">
          <RecentOrders orders={orders} customers={customers} />
        </div>
        <div>
          <TopProducts products={products} orders={orders} />
        </div>
      </div>
    </SellerLayout>
  );
}
