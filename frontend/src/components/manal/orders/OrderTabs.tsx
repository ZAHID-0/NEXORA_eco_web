import React from 'react';
import { Search } from 'lucide-react';

export type OrderFilterStatus = 'all' | 'in_transit' | 'delivered' | 'cancelled';

interface OrderTabsProps {
  currentTab: OrderFilterStatus;
  onTabChange: (tab: OrderFilterStatus) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const OrderTabs: React.FC<OrderTabsProps> = ({
  currentTab,
  onTabChange,
  searchQuery,
  onSearchChange,
}) => {
  const tabs: { id: OrderFilterStatus; label: string }[] = [
    { id: 'all', label: 'All orders' },
    { id: 'in_transit', label: 'In transit' },
    { id: 'delivered', label: 'Delivered' },
    { id: 'cancelled', label: 'Cancelled' },
  ];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      {/* Status Filter Pill Tabs */}
      <div className="bg-gray-100 p-1 rounded-xl flex items-center gap-1 self-start">
        {tabs.map((tab) => {
          const active = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                active
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search Input */}
      <div className="relative w-full sm:w-64">
        <Search
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search orders"
          className="w-full bg-white text-xs text-gray-800 placeholder:text-gray-400 pl-9 pr-3.5 py-2 rounded-xl border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary/20 transition outline-none"
        />
      </div>
    </div>
  );
};

export default OrderTabs;
