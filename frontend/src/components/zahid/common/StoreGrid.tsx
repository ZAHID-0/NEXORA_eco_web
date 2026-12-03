import StoreCard from '../stores/StoreCard';
import type { StoreGridProps } from '../../../types/zahid';

function StoreGrid({ stores, ranked = false }: StoreGridProps) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {stores.map((store, index) => (
        <StoreCard
          key={store.id}
          store={store}
          rank={ranked ? index + 1 : undefined}
        />
      ))}
    </div>
  );
}

export default StoreGrid;
