import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { StatsRange } from '../../../services/oussama/types';
import ChartCard from '../common/ChartCard';

type Props = {
  data: { label: string; revenue: number }[];
  range: StatsRange;
};

function getRangeTitle(range: StatsRange) {
  if (range === '7d') return 'Last 7 days';
  if (range === '30d') return 'Last 30 days';
  if (range === '90d') return 'Last 90 days';
  return 'Last 12 months';
}

export default function RevenueChart({ data, range }: Props) {
  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0);

  return (
    <ChartCard
      title={`Revenue (${getRangeTitle(range)})`}
      subtitle="Store revenue in Mad"
      action={
        <div className="text-right">
          <p className="text-xs font-semibold text-gray-400 uppercase">Total</p>
          <p className="text-base font-bold text-gray-900">{totalRevenue} Mad</p>
        </div>
      }
    >
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} />
            <Tooltip formatter={(value) => [`${value} Mad`, 'Revenue']} />
            <Bar dataKey="revenue" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
