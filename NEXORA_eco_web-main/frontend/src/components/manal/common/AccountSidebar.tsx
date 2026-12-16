import React from 'react';
import { NavLink } from 'react-router-dom';
import { Package, User, HelpCircle } from 'lucide-react';
import { orderService } from '../../../services/manal/orderService';
import { useAuth } from '../../../contexts/manal/AuthContext';

export const AccountSidebar: React.FC = () => {
  const { user } = useAuth();
  const orders = orderService.getOrders(user?.id);
  const activeOrdersCount = orders.filter((o) => o.status === 'in_transit' || o.status === 'processing').length;

  return (
    <aside className="w-full lg:w-64 shrink-0 flex flex-col justify-between gap-8">
      <div>
        <h3 className="text-[11px] font-bold text-gray-400 tracking-wider uppercase mb-3 px-3">
          Account Menu
        </h3>

        <nav className="space-y-1">
          <NavLink
            to="/account/orders"
            className={({ isActive }) =>
              `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition ${
                isActive
                  ? 'bg-blue-50 text-primary'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/60'
              }`
            }
          >
            <div className="flex items-center gap-2.5">
              <Package size={17} className="text-current" />
              <span>My orders</span>
            </div>
            {activeOrdersCount > 0 && (
              <span className="text-xs font-bold text-gray-600 bg-gray-100 rounded-full px-2 py-0.5">
                {activeOrdersCount}
              </span>
            )}
          </NavLink>

          <NavLink
            to="/account"
            end
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition ${
                isActive
                  ? 'bg-blue-50 text-primary'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/60'
              }`
            }
          >
            <User size={17} className="text-current" />
            <span>Personal details</span>
          </NavLink>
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
