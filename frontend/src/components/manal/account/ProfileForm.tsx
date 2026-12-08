import React from 'react';
import { useDemoData } from '../../../contexts/data/DemoDataContext';

export const ProfileForm: React.FC = () => {
  const { users } = useDemoData();
  const user = users[0];
  const [firstName, ...lastName] = user.name.split(' ');

  return (
    <section className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs">
      <div className="mb-5">
        <h3 className="text-base font-bold text-gray-900">Profile information</h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Sample details from the frontend data file. Editing will be available with the backend.
        </p>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1 text-xs font-semibold text-gray-700">
            First name
            <input readOnly value={firstName} className="w-full bg-gray-50 text-xs sm:text-sm text-gray-900 px-3.5 py-2.5 rounded-xl border border-gray-200 outline-none" />
          </label>
          <label className="space-y-1 text-xs font-semibold text-gray-700">
            Last name
            <input readOnly value={lastName.join(' ')} className="w-full bg-gray-50 text-xs sm:text-sm text-gray-900 px-3.5 py-2.5 rounded-xl border border-gray-200 outline-none" />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1 text-xs font-semibold text-gray-700">
            Email address
            <input readOnly type="email" value={user.email} className="w-full bg-gray-50 text-xs sm:text-sm text-gray-900 px-3.5 py-2.5 rounded-xl border border-gray-200 outline-none" />
          </label>
          <label className="space-y-1 text-xs font-semibold text-gray-700">
            Phone number
            <input readOnly type="tel" value={user.phone} className="w-full bg-gray-50 text-xs sm:text-sm text-gray-900 px-3.5 py-2.5 rounded-xl border border-gray-200 outline-none" />
          </label>
        </div>
      </div>
    </section>
  );
};

export default ProfileForm;
