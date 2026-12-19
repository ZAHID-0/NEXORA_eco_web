import React from 'react';
import { Package, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { AccountSidebarProps } from '../../../types/manal';

export const AccountSidebar: React.FC<AccountSidebarProps> = ({ activePage, activeOrdersCount }) => {
  return (
    <aside className="flex min-h-[calc(100vh-56px)] w-full shrink-0 flex-col justify-between border-r border-gray-200 bg-white px-3 py-6 md:w-[210px]">
      <div>
        <h3 className="text-[11px] font-bold text-gray-400 tracking-wider uppercase mb-3 px-3">
          Account Menu
        </h3>

        <nav className="space-y-1">
          <Link to="/orders" className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold ${activePage === 'orders' ? 'bg-blue-50 text-primary' : 'text-gray-600 hover:bg-gray-50'}`}>
            <div className="flex items-center gap-2.5">
              <Package size={17} className="text-current" />
              <span>My orders</span>
            </div>
            {activeOrdersCount > 0 && (
              <span className="text-xs font-bold text-gray-600 bg-gray-100 rounded-full px-2 py-0.5">
                {activeOrdersCount}
              </span>
            )}
          </Link>

          <Link to="/account" className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${activePage === 'profile' ? 'bg-blue-50 text-primary' : 'text-gray-600 hover:bg-gray-50'}`}>
            <User size={17} className="text-current" />
            <span>Personal details</span>
          </Link>
        </nav>
      </div>

      {/* Customer Support Card */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs">
        <h4 className="text-sm font-bold text-gray-900 mb-1">
          Here when you need us
        </h4>
        <p className="text-xs text-gray-500 leading-relaxed mb-3">
          Our customer care team is ready to help with your marketplace orders.
        </p>
        <a
          href="mailto:support@nexora.test"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          <span>Visit help center</span>
        </a>
      </div>
    </aside>
  );
};

export default AccountSidebar;
