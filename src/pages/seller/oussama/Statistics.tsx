import { useState } from 'react';
import SellerLayout from '../../../components/oussama/common/SellerLayout';
import Funnel from '../../../components/oussama/statistics/Funnel';
import PerformanceTable from '../../../components/oussama/statistics/PerformanceTable';
import RangeSwitch from '../../../components/oussama/statistics/RangeSwitch';
import RevenueChart from '../../../components/oussama/statistics/RevenueChart';
import TrafficSources from '../../../components/oussama/statistics/TrafficSources';
import {
  getProductPerformance,
  getRevenueChartData,
  getSellerStats,
} from '../../../services/oussama/statsService';
import { getSellerStore } from '../../../services/oussama/storeService';
import type { StatsRange } from '../../../services/oussama/types';

export default function Statistics() {
  const store = getSellerStore();
  const stats = getSellerStats(store.id);
  const [range, setRange] = useState<StatsRange>('30d');

  const chartData = getRevenueChartData(stats, range);
  const productRows = getProductPerformance(store.id);

  return (
    <SellerLayout
      title="Statistics"
      subtitle="Analyze store revenue, traffic channels, sales funnel, and product performance."
      actions={<RangeSwitch value={range} onChange={setRange} />}
    >
      <RevenueChart data={chartData} range={range} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TrafficSources sources={stats.trafficSources} />
        <Funnel steps={stats.funnel} />
      </div>

      <PerformanceTable rows={productRows} />
    </SellerLayout>
  );
}
