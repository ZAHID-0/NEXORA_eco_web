import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ChartCard from '../common/ChartCard';

interface SalesChartProps {
  data: number[];
}

export default function SalesChart({ data }: SalesChartProps) {
  const chartData = data.map((value, idx) => ({
    day: `Day ${idx + 1}`,
    revenue: value,
  }));

  const total = data.reduce((sum, val) => sum + val, 0);

  return (
    <ChartCard
      title="Sales Overview (30 days)"
      subtitle="Daily store revenue in Mad"
      action={
        <div className="text-right">
          <p className="text-xs font-medium text-gray-400">30-day total</p>
          <p className="text-base font-bold text-gray-900">{total.toLocaleString()} Mad</p>
        </div>
      }
    >
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="nexoraSalesFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fontSize: 11, fill: '#64748B' }}
              axisLine={false}
              tickLine={false}
              interval={4}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#64748B' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '0.75rem',
                borderColor: '#E2E8F0',
                fontSize: '12px',
              }}
              formatter={(value) => [`${value} Mad`, 'Revenue']}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#2563EB"
              strokeWidth={2.5}
              fill="url(#nexoraSalesFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
