import ChartCard from '../common/ChartCard';

interface FunnelStep {
  step: string;
  value: number;
}

interface FunnelProps {
  steps: FunnelStep[];
}

export default function Funnel({ steps }: FunnelProps) {
  const maxVal = steps[0]?.value || 1;

  return (
    <ChartCard
      title="Sales funnel"
      subtitle="How store visits convert into completed purchases"
    >
      <div className="space-y-4 pt-1">
        {steps.map((item, idx) => {
          const widthPct = Math.max(8, Math.round((item.value / maxVal) * 100));
          const prevVal = idx > 0 ? steps[idx - 1].value : item.value;
          const stepRate = prevVal > 0 ? ((item.value / prevVal) * 100).toFixed(1) : '100';

          return (
            <div key={item.step} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-gray-800">{item.step}</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-900">
                    {item.value.toLocaleString()}
                  </span>
                  {idx > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-primary text-[0.65rem] font-bold">
                      {stepRate}% from prev
                    </span>
                  )}
                </div>
              </div>
              <div className="w-full h-3 rounded-full bg-gray-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{
                    width: `${widthPct}%`,
                    opacity: 1 - idx * 0.14,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </ChartCard>
  );
}
