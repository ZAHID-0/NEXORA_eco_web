import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { orderService, type Order } from '../../../services/manal/orderService';
import { useAuth } from '../../../contexts/manal/AuthContext';
import OrderTabs, { type OrderFilterStatus } from '../../../components/manal/orders/OrderTabs';
import OrderRow from '../../../components/manal/orders/OrderRow';

export const Orders: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [currentTab, setCurrentTab] = useState<OrderFilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const loadOrders = () => {
    const list = orderService.getOrders(user?.id);
    setOrders(list);
  };

  useEffect(() => {
    loadOrders();
  }, [user]);

  const handleCancelOrder = (orderId: string) => {
    const success = orderService.cancelOrder(orderId);
    if (success) {
      toast.success(`Order ${orderId} has been cancelled.`);
      loadOrders();
    }
  };

  // Filter orders by tab and search
  const filteredOrders = orders.filter((order) => {
    // Tab filter
    if (currentTab === 'in_transit' && order.status !== 'in_transit' && order.status !== 'processing') {
      return false;
    }
    if (currentTab === 'delivered' && order.status !== 'delivered') {
      return false;
    }
    if (currentTab === 'cancelled' && order.status !== 'cancelled') {
      return false;
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchId = order.id.toLowerCase().includes(q);
      const matchStore = order.storeName.toLowerCase().includes(q);
      const matchItem = order.items.some((i) => i.name.toLowerCase().includes(q));
      return matchId || matchStore || matchItem;
    }

    return true;
  });

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <span className="text-[11px] font-bold text-primary tracking-wider uppercase mb-1 block">
          Your account
        </span>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
          My orders
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Track your purchases from independent stores, all in one place.
        </p>
      </div>

      {/* Tabs and search bar */}
      <OrderTabs
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Showing count */}
      <div className="mt-6 mb-4">
        <p className="text-xs text-gray-500 font-medium">
          Showing <span className="text-gray-900 font-semibold">{filteredOrders.length}</span>{' '}
          {filteredOrders.length === 1 ? 'order' : 'orders'}
        </p>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-gray-50 text-gray-400 flex items-center justify-center mx-auto mb-3">
            <Package size={24} />
          </div>
          <h3 className="font-bold text-gray-900 text-base mb-1">
            No orders found
          </h3>
          <p className="text-xs text-gray-500 max-w-xs mx-auto mb-5 leading-relaxed">
            {searchQuery
              ? `No orders matching "${searchQuery}". Try a different keyword.`
              : 'You have not placed any orders in this category yet.'}
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 bg-primary hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition"
          >
            <span>Start shopping</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => (
            <OrderRow
              key={order.id}
              order={order}
              onCancel={handleCancelOrder}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
