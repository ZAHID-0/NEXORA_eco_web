import React from 'react';
import { Check } from 'lucide-react';
import { useDemoData } from '../../../contexts/data/DemoDataContext';

export const AddressList: React.FC = () => {
  const { users } = useDemoData();
  const addresses = users[0].addresses;

  return (
    <section className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs mt-6">
      <div className="mb-5">
        <h3 className="text-base font-bold text-gray-900">Saved addresses</h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Sample addresses from the frontend data file. Address management will be available with the backend.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {addresses.map((address) => (
          <article
            key={address.id}
            className={`rounded-2xl p-4 ${
              address.isDefault
                ? 'border-2 border-primary/30 bg-blue-50/20'
                : 'border border-gray-200 bg-white'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-bold text-sm text-gray-900">{address.label}</h4>
              {address.isDefault && (
                <span className="bg-blue-100 text-primary font-semibold text-[11px] px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                  <Check size={11} />
                  Default
                </span>
              )}
            </div>
            <div className="text-xs text-gray-600 space-y-0.5 leading-relaxed">
              <p>{address.street}</p>
              <p>{address.city} {address.postalCode}</p>
              <p>{address.country}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default AddressList;
