import { DollarSign, Eye, Percent, ShoppingCart } from 'lucide-react';
import type { StatsData } from '../../../services/oussama/types';
import StatCard from '../common/StatCard';

type Props = {
  kpis: StatsData['kpis'];
};

export default function KpiRow({ kpis }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <StatCard
        title="Total Revenue"
        value={`${kpis.revenue.value} Mad`}
        change={kpis.revenue.change}
        subtitle="Last 30 days"
        icon={<DollarSign size={20} />}
      />
      <StatCard
        title="Orders"
        value={kpis.orders.value}
        change={kpis.orders.change}
        subtitle="Last 30 days"
        icon={<ShoppingCart size={20} />}
      />
      <StatCard
        title="Store Visitors"
        value={kpis.visitors.value}
        change={kpis.visitors.change}
        subtitle="Last 30 days"
        icon={<Eye size={20} />}
      />
      <StatCard
        title="Conversion Rate"
        value={`${kpis.conversion.value}%`}
        change={kpis.conversion.change}
        subtitle="Visits to orders"
        icon={<Percent size={20} />}
      />
    </div>
  );
}
