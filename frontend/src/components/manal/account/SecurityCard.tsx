import React from 'react';
import { useDemoData } from '../../../contexts/data/DemoDataContext';

export const SecurityCard: React.FC = () => {
  const { users } = useDemoData();
  const user = users[0];

  return (
    <section className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs">
      <div className="mb-5">
        <h3 className="text-base font-bold text-gray-900">Account security</h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Account security settings will be available when authentication is connected.
        </p>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-gray-900">Email address</p>
          <p className="text-[11px] text-gray-500 mt-0.5">{user.email}</p>
        </div>
        <span className="bg-gray-100 text-gray-600 font-semibold text-xs px-2.5 py-1 rounded-full">
          Preview
        </span>
      </div>
    </section>
  );
};

export default SecurityCard;
