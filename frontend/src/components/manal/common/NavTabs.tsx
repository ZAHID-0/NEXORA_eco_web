import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { NavTabsProps } from '../../../types/manal';

export const NavTabs: React.FC<NavTabsProps> = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const tabs = [
    { label: 'Discover', path: '/' },
    { label: 'Shop all', path: '/shop' },
    { label: 'Stores', path: '/stores' },
    { label: 'Home & living', path: '/shop?category=Home' },
    { label: 'Style', path: '/shop?category=Fashion' },
    { label: 'Beauty', path: '/shop?category=Beauty' },
    { label: 'Gifts', path: '/shop?category=Stationery' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    if (path.includes('?')) {
      const [base, query] = path.split('?');
      const [key, value] = query.split('=');
      return location.pathname === base && new URLSearchParams(location.search).get(key) === value;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="border-t border-gray-100 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <nav className="flex items-center gap-8 overflow-x-auto no-scrollbar py-2.5 text-xs sm:text-sm">
          {tabs.map((tab) => {
            const active = isActive(tab.path);
            return (
              <button
                key={tab.label}
                onClick={() => navigate(tab.path)}
                className={`whitespace-nowrap transition-colors duration-150 py-1 font-medium cursor-pointer ${
                  active
                    ? 'text-primary border-b-2 border-primary font-semibold'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default NavTabs;
