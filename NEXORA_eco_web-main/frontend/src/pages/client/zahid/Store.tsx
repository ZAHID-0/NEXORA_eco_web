import React from 'react';
import { useParams } from 'react-router-dom';
import storesData from '../../../data/zahid/stores.json';

export const Store: React.FC = () => {
  const { storeId } = useParams<{ storeId: string }>();
  const store = storesData.find((s) => s.id === storeId) || storesData[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
      <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-xs mb-8">
        <img src={store.banner} alt={store.name} className="w-full h-48 object-cover" />
        <div className="p-6">
          <h1 className="text-2xl font-bold text-gray-900">{store.name}</h1>
          <p className="text-xs text-gray-500 mt-1">{store.description}</p>
        </div>
      </div>
    </div>
  );
};

export default Store;
