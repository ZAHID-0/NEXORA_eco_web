import React from 'react';
import storesData from '../../../data/zahid/stores.json';
import StoreCard from '../../../components/zahid/StoreCard';

export const Stores: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
      <div className="mb-6">
        <span className="text-xs font-bold text-primary tracking-wider uppercase">
          Independent Stores
        </span>
        <h1 className="text-3xl font-extrabold text-gray-900 mt-1">
          Every shop, in one place.
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Browse independent stores and makers.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {storesData.map((store) => (
          <StoreCard key={store.id} store={store} />
        ))}
      </div>
    </div>
  );
};

export default Stores;
