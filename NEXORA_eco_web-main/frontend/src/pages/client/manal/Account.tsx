import React from 'react';
import { useAuth } from '../../../contexts/manal/AuthContext';
import ProfileForm from '../../../components/manal/account/ProfileForm';
import AddressList from '../../../components/manal/account/AddressList';
import SecurityCard from '../../../components/manal/account/SecurityCard';

export const Account: React.FC = () => {
  const { user } = useAuth();

  const getInitials = (name?: string) => {
    if (!name) return 'AM';
    return name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <div>
      {/* Page Header */}
      <div className="mb-6">
        <span className="text-[11px] font-bold text-primary tracking-wider uppercase mb-1 block">
          Your account
        </span>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
          Personal details
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Keep your account information and addresses up to date.
        </p>
      </div>

      {/* 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (7 cols): ProfileForm and Saved Addresses */}
        <div className="lg:col-span-7 space-y-6">
          <ProfileForm />
          <AddressList />
        </div>

        {/* Right Column (5 cols): Profile Photo and Account Security */}
        <div className="lg:col-span-5 space-y-6">
          {/* Profile Photo Card */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-blue-100 text-primary font-extrabold text-base flex items-center justify-center shrink-0 ring-2 ring-primary/10">
              {getInitials(user?.name)}
            </div>
            <div>
              <h4 className="font-bold text-sm text-gray-900">
                {user?.name || 'Avery Morgan'}
              </h4>
              <p className="text-xs text-gray-400 mt-0.5">
                Member since {user?.memberSince || 'September 2023'}
              </p>
            </div>
          </div>

          {/* Account Security Card */}
          <SecurityCard />
        </div>
      </div>
    </div>
  );
};

export default Account;
