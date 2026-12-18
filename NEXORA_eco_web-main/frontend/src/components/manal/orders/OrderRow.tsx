import React, { useState } from 'react';
import { Package, ChevronRight, Ban, CheckCircle2, Clock, X } from 'lucide-react';
import type { Order } from '../../../services/manal/orderService';

interface OrderRowProps {
  order: Order;
  onCancel?: (orderId: string) => void;
}

export const OrderRow: React.FC<OrderRowProps> = ({ order, onCancel }) => {
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const getStatusBadge = () => {
    switch (order.status) {
      case 'in_transit':
      case 'processing':
        return (
          <span className="bg-blue-50 text-blue-600 border border-blue-200 font-semibold text-xs px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
            <Clock size={11} />
            <span>In transit</span>
          </span>
        );
      case 'delivered':
        return (
          <span className="bg-emerald-50 text-emerald-600 border border-emerald-200 font-semibold text-xs px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
            <CheckCircle2 size={11} />
            <span>Delivered</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="bg-rose-50 text-rose-600 border border-rose-200 font-semibold text-xs px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
            <Ban size={11} />
            <span>Cancelled</span>
          </span>
        );
    }
  };

  const firstItem = order.items[0];
  const totalItemCount = order.items.reduce((s, i) => s + i.qty, 0);

  return (
    <>
      <div
        onClick={() => setIsDetailOpen(true)}
        className="bg-white rounded-2xl border border-gray-200/80 p-5 mb-4 hover:border-gray-300 transition-all cursor-pointer group shadow-xs"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          {/* Left: Thumbnail & Details */}
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <img
              src={firstItem?.image || '/images/products/headphones.webp'}
              alt={firstItem?.name || 'Order product'}
              className="w-16 h-16 sm:w-18 sm:h-18 rounded-xl object-cover bg-gray-50 border border-gray-100 shrink-0"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/images/products/headphones.webp';
              }}
            />

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="font-bold text-gray-900 text-sm">
                  {order.id}
                </span>
                {getStatusBadge()}
              </div>

              <p className="text-xs text-gray-500 mt-1">
                {order.date} · {totalItemCount} {totalItemCount === 1 ? 'item' : 'items'} ·{' '}
                <span className="font-medium text-gray-700">{order.storeName}</span>
              </p>

              <h4 className="font-semibold text-gray-900 text-sm mt-1 truncate group-hover:text-primary transition-colors">
                {firstItem?.name}
                {order.items.length > 1 && (
                  <span className="text-xs text-gray-400 font-normal ml-1">
                    +{order.items.length - 1} more
                  </span>
                )}
              </h4>
            </div>
          </div>

          {/* Right: Price & Delivery Note */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100">
            <span className="font-bold text-base sm:text-lg text-gray-900">
              ${order.total.toFixed(2)}
            </span>
            {order.deliveryDateText && (
              <span className="text-xs text-gray-500 font-medium sm:mt-0.5">
                {order.deliveryDateText}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Order Details Modal */}
      {isDetailOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold text-gray-900">{order.id}</h3>
                  {getStatusBadge()}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Ordered on {order.date} from {order.storeName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDetailOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Tracking progress */}
            <div className="my-5 p-4 bg-gray-50 rounded-2xl border border-gray-100">
              <p className="text-xs font-bold text-gray-900 mb-2">Delivery Status</p>
              <p className="text-xs text-gray-600 font-medium">
                {order.deliveryDateText || 'In progress'}
              </p>
              {order.deliveryAddress && (
                <p className="text-[11px] text-gray-400 mt-1">
                  Destination: {order.deliveryAddress}
                </p>
              )}
            </div>

            {/* Items list */}
            <div className="space-y-3 mb-6">
              <p className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                Items in this order
              </p>
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image || '/images/products/headphones.webp'}
                      alt={item.name}
                      className="w-12 h-12 rounded-lg object-cover bg-gray-50 border border-gray-100"
                    />
                    <div>
                      <h5 className="font-semibold text-xs text-gray-900">
                        {item.name}
                      </h5>
                      <p className="text-[11px] text-gray-500">
                        Qty: {item.qty} {item.variant ? `· ${item.variant}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-xs text-gray-900">
                    ${(item.price * item.qty).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Price summary */}
            <div className="bg-gray-50 rounded-2xl p-4 text-xs space-y-2 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Items Subtotal</span>
                <span>${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>{order.shipping === 0 ? 'Free' : `$${order.shipping.toFixed(2)}`}</span>
              </div>
              <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-gray-900 text-sm">
                <span>Total</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              {order.status !== 'delivered' && order.status !== 'cancelled' && onCancel && (
                <button
                  type="button"
                  onClick={() => {
                    onCancel(order.id);
                    setIsDetailOpen(false);
                  }}
                  className="py-2.5 px-4 rounded-xl border border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                >
                  Cancel order
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsDetailOpen(false)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-800 transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default OrderRow;
