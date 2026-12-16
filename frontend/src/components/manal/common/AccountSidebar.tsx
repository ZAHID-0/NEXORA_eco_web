// Import package and user icons for the sidebar menu links
import { Package, User } from 'lucide-react';
// Import Link for switching between Orders and Account pages
import { Link } from 'react-router-dom';

// Props accepted by AccountSidebar
interface AccountSidebarProps {
  activePage: 'orders' | 'profile'; // Highlights the active link
  activeOrdersCount: number; // Number shown in the badge next to My orders
}

// Left navigation sidebar shared by the Account and Orders pages
function AccountSidebar({ activePage, activeOrdersCount }: AccountSidebarProps) {
  return (
    <aside className="flex w-full shrink-0 flex-col justify-between border-b border-gray-200 bg-white px-3 py-6 md:min-h-[calc(100vh-64px)] md:w-[220px] md:border-b-0 md:border-r">
      {/* Menu links */}
      <div>
        <h3 className="mb-3 px-3 text-[11px] font-bold uppercase tracking-wider text-gray-400">
          Account Menu
        </h3>

        <nav className="space-y-1">
          {/* Link to My orders page */}
          <Link
            to="/orders"
            className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
              activePage === 'orders'
                ? 'bg-blue-50 text-primary'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Package size={17} />
              <span>My orders</span>
            </div>
            {/* Show active order count badge if greater than zero */}
            {activeOrdersCount > 0 && (
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-bold text-gray-600">
                {activeOrdersCount}
              </span>
            )}
          </Link>

          {/* Link to Personal details page */}
          <Link
            to="/account"
            className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
              activePage === 'profile'
                ? 'bg-blue-50 text-primary'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <User size={17} />
            <span>Personal details</span>
          </Link>
        </nav>
      </div>

      {/* Bottom support card */}
      <div className="mt-6 rounded-2xl border border-gray-200/80 bg-white p-4 shadow-xs">
        <h4 className="mb-1 text-sm font-bold text-gray-900">Need help?</h4>
        <p className="mb-3 text-xs leading-relaxed text-gray-500">
          Our support team is ready to help with your marketplace orders.
        </p>
        <a
          href="mailto:support@nexora.test"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          Contact support
        </a>
      </div>
    </aside>
  );
}

export default AccountSidebar;
