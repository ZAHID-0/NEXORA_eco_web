import React from 'react';
import { Link } from 'react-router-dom';
import { Package, TrendingUp, Users, ShoppingBag } from 'lucide-react';

export const Dashboard: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <span className="text-xs font-bold text-primary tracking-wider uppercase">Your Store</span>
          <h1 className="text-3xl font-extrabold text-gray-900 mt-1">Store overview</h1>
          <p className="text-xs text-gray-500 mt-1">See how your store is doing this month.</p>
        </div>
        <Link
          to="/seller/products/new"
          className="bg-primary hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition"
        >
          + Add product
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-xs">
          <p className="text-xs text-gray-500 font-medium">Revenue</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">$12,412</p>
          <span className="text-xs text-emerald-600 font-semibold mt-1 inline-block">↑ 12.4% vs previous 30 days</span>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-xs">
          <p className="text-xs text-gray-500 font-medium">Orders</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">98</p>
          <span className="text-xs text-emerald-600 font-semibold mt-1 inline-block">↑ 8.1% vs previous 30 days</span>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-xs">
          <p className="text-xs text-gray-500 font-medium">Store visitors</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">4,860</p>
          <span className="text-xs text-emerald-600 font-semibold mt-1 inline-block">↑ 18.2% vs previous 30 days</span>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-xs">
          <p className="text-xs text-gray-500 font-medium">Conversion rate</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">2.0%</p>
          <span className="text-xs text-rose-500 font-semibold mt-1 inline-block">↘ 0.2 pts vs previous 30 days</span>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
