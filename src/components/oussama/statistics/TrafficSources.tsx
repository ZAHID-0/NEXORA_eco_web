import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import ChartCard from '../common/ChartCard';

interface TrafficSourceItem {
  source: string;
  percent: number;
}

interface TrafficSourcesProps {
  sources: TrafficSourceItem[];
}

const COLORS = ['#2563EB', '#0F7A55', '#F59E0B', '#7C3AED'];

export default function TrafficSources({ sources }: TrafficSourcesProps) {
  return (
    <ChartCard title="Traffic sources" subtitle="Where your store visitors come from">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={sources}
                dataKey="percent"
                nameKey="source"
                innerRadius={52}
                outerRadius={78}
                paddingAngle={3}
              >
                {sources.map((entry, idx) => (
                  <Cell key={entry.source} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`${value}%`, 'Share']} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-3">
          {sources.map((item, idx) => (
            <div key={item.source} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-2 text-gray-800">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  />
                  {item.source}
                </span>
                <span className="font-bold text-gray-900">{item.percent}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${item.percent}%`,
                    backgroundColor: COLORS[idx % COLORS.length],
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </ChartCard>
  );
}
