import { MapPin } from 'lucide-react';
import ChartCard from '../common/ChartCard';

interface CityShare {
  city: string;
  percent: number;
}

interface TopCitiesProps {
  cities: CityShare[];
}

export default function TopCities({ cities }: TopCitiesProps) {
  return (
    <ChartCard
      title="Top cities"
      subtitle="Where your buyers and followers live"
    >
      <div className="space-y-3.5">
        {cities.map((item, idx) => (
          <div key={item.city} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-2 text-gray-800">
                <span className="w-5 h-5 rounded-full bg-primary-light/70 text-primary text-[0.65rem] font-bold flex items-center justify-center">
                  {idx + 1}
                </span>
                <MapPin size={13} className="text-gray-400" />
                {item.city}
              </span>
              <span className="font-bold text-gray-900">{item.percent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${item.percent}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </ChartCard>
  );
}
