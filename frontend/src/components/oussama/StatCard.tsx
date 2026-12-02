import type { ReactNode } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';

type StatCardProps = {
  title: string;
  value: string;
  change?: number;
  subtitle?: string;
  icon: ReactNode;
};

function StatCard({ title, value, change, subtitle, icon }: StatCardProps) {
  const isPositive = typeof change === 'number' && change >= 0;

  return (
    <div className="seller-card p-5 flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          {title}
        </span>
        <div className="w-9 h-9 rounded-lg bg-primary-light text-primary flex items-center justify-center shrink-0">
          {icon}
        </div>
      </div>

      <div className="flex items-end justify-between gap-2">
        <p className="text-2xl font-bold text-gray-900">{value}</p>

        {typeof change === 'number' && (
          <span
            className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${
              isPositive
                ? 'bg-green-100 text-green-700'
                : 'bg-red-100 text-red-700'
            }`}
          >
            {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {isPositive ? `+${change}%` : `${change}%`}
          </span>
        )}
      </div>

      {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
    </div>
  );
}

export default StatCard;
