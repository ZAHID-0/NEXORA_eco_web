import statsJson from '../../data/oussama/stats.json';
import { getSellerOrders } from './orderService';
import { getSellerProducts } from './productService';
import { CURRENT_STORE_ID } from './storeService';
import type { StatsData, StatsRange } from './types';

export type ProductPerformance = {
  id: string;
  name: string;
  category: string;
  image: string;
  views: number;
  orders: number;
  conversionRate: number;
  revenue: number;
  stock: number;
};

// Get seller statistics (Later: GET /api/seller/statistics)
export function getSellerStats(storeId: string = CURRENT_STORE_ID): StatsData {
  const stats = statsJson as StatsData;
  return { ...stats, storeId };
}

// Convert stats into chart points depending on the chosen time range
export function getRevenueChartData(stats: StatsData, range: StatsRange) {
  if (range === '7d') {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return stats.revenueLast30Days.slice(-7).map((value, i) => ({
      label: days[i],
      revenue: value,
    }));
  }

  if (range === '30d') {
    return stats.revenueLast30Days.map((value, i) => ({
      label: `Day ${i + 1}`,
      revenue: value,
    }));
  }

  if (range === '90d') {
    return stats.revenueLast12Months.slice(-3).map((item) => ({
      label: item.month,
      revenue: item.value,
    }));
  }

  return stats.revenueLast12Months.map((item) => ({
    label: item.month,
    revenue: item.value,
  }));
}

// Calculate simple per-product sales & revenue from store orders
export function getProductPerformance(storeId: string = CURRENT_STORE_ID): ProductPerformance[] {
  const products = getSellerProducts(storeId);
  const orders = getSellerOrders(storeId).filter((o) => o.status !== 'cancelled');

  return products.map((product, index) => {
    let soldCount = 0;
    let totalRevenue = 0;

    for (const order of orders) {
      for (const item of order.items) {
        if (item.productId === product.id) {
          soldCount += item.qty;
          totalRevenue += item.qty * item.price;
        }
      }
    }

    const views = 400 + (products.length - index) * 150 + soldCount * 30;
    const finalOrders = soldCount > 0 ? soldCount : Math.max(1, 4 - index);
    const finalRevenue = totalRevenue > 0 ? totalRevenue : finalOrders * product.price;
    const conversionRate = Number(((finalOrders / views) * 100).toFixed(1));

    return {
      id: product.id,
      name: product.name,
      category: product.category,
      image: product.image,
      views,
      orders: finalOrders,
      conversionRate,
      revenue: finalRevenue,
      stock: product.stock,
    };
  });
}
