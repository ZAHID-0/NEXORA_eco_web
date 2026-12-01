import type { ReactNode } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';

type Props = {
  title: string;
  value: string | number;
  change?: number;
  subtitle?: string;
  icon?: ReactNode;
};

export default function StatCard({ title, value, change, subtitle, icon }: Props) {
  const isPositive = (change ?? 0) >= 0;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        {icon && (
          <div className="w-10 h-10 rounded-xl bg-primary-light/60 text-primary flex items-center justify-center shrink-0">
            {icon}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 text-xs">
        {change !== undefined && (
          <span
            className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded-full ${
              isPositive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}
          >
            {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {isPositive ? `+${change}%` : `${change}%`}
          </span>
        )}
        <span className="text-gray-400 font-medium">{subtitle ?? 'vs last month'}</span>
      </div>
    </div>
  );
}
