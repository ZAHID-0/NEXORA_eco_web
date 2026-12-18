export interface OrderItem {
  productId: string;
  name: string;
  qty: number;
  price: number;
  image?: string;
  variant?: string;
}

export interface Order {
  id: string;
  userId: string;
  storeId: string;
  storeName: string;
  date: string;
  status: 'in_transit' | 'delivered' | 'cancelled' | 'processing';
  statusLabel?: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  deliveryDateText?: string;
  deliveryAddress?: string;
}

const ORDERS_STORAGE_KEY = 'nexora_orders_db';

const initialMockOrders: Order[] = [
  {
    id: 'NX-24861',
    userId: 'u1',
    storeId: 's1',
    storeName: 'Northline Studio',
    date: 'Jun 18, 2025',
    status: 'in_transit',
    statusLabel: 'In transit',
    items: [
      {
        productId: 'p1',
        name: 'Studio Wireless Headphones',
        qty: 1,
        price: 213.42,
        image: '/images/products/headphones.webp',
        variant: 'Midnight blue',
      },
    ],
    subtotal: 213.42,
    shipping: 0,
    total: 213.42,
    deliveryDateText: 'Arrives Sat, Jun 21',
    deliveryAddress: '18 Wythe Avenue, Apt 4B, Brooklyn, NY 11249',
  },
  {
    id: 'NX-24792',
    userId: 'u1',
    storeId: 's2',
    storeName: 'Morrow & Muse',
    date: 'Jun 11, 2025',
    status: 'delivered',
    statusLabel: 'Delivered',
    items: [
      {
        productId: 'p5',
        name: 'The Everyday Shoulder Bag',
        qty: 1,
        price: 167.83,
        image: '/images/products/backpack.webp',
        variant: 'Tan',
      },
    ],
    subtotal: 167.83,
    shipping: 0,
    total: 167.83,
    deliveryDateText: 'Delivered Jun 14',
    deliveryAddress: '18 Wythe Avenue, Apt 4B, Brooklyn, NY 11249',
  },
  {
    id: 'NX-24615',
    userId: 'u1',
    storeId: 's5',
    storeName: 'Fieldwork Studio',
    date: 'May 29, 2025',
    status: 'delivered',
    statusLabel: 'Delivered',
    items: [
      {
        productId: 'p13',
        name: 'Cloudstep Runner',
        qty: 2,
        price: 63.25,
        image: '/images/products/sneaker.webp',
        variant: 'Size 42',
      },
    ],
    subtotal: 126.5,
    shipping: 0,
    total: 126.5,
    deliveryDateText: 'Delivered Jun 2',
    deliveryAddress: '18 Wythe Avenue, Apt 4B, Brooklyn, NY 11249',
  },
  {
    id: 'NX-24388',
    userId: 'u1',
    storeId: 's4',
    storeName: 'Kindred Skin',
    date: 'May 06, 2025',
    status: 'cancelled',
    statusLabel: 'Cancelled',
    items: [
      {
        productId: 'p10',
        name: 'Daily Dew Serum Set',
        qty: 1,
        price: 38.0,
        image: '/images/products/cream.webp',
      },
    ],
    subtotal: 38.0,
    shipping: 0,
    total: 38.0,
    deliveryDateText: 'Refunded',
    deliveryAddress: '18 Wythe Avenue, Apt 4B, Brooklyn, NY 11249',
  },
];

function getStoredOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(initialMockOrders));
      return initialMockOrders;
    }
    return JSON.parse(raw);
  } catch {
    return initialMockOrders;
  }
}

function saveOrders(orders: Order[]): void {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch (e) {
    console.error('Failed to save orders to localStorage', e);
  }
}

export const orderService = {
  getOrders(userId?: string): Order[] {
    const orders = getStoredOrders();
    if (!userId) return orders;
    return orders.filter((o) => o.userId === userId || !o.userId);
  },

  createOrder(orderData: Omit<Order, 'id' | 'date'>): Order {
    const orders = getStoredOrders();
    const newId = 'NX-' + Math.floor(10000 + Math.random() * 90000);
    const today = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });

    const newOrder: Order = {
      ...orderData,
      id: newId,
      date: today,
      status: orderData.status || 'in_transit',
      statusLabel: orderData.statusLabel || 'In transit',
      deliveryDateText: orderData.deliveryDateText || 'Arrives in 3–5 business days',
    };

    orders.unshift(newOrder);
    saveOrders(orders);
    return newOrder;
  },

  cancelOrder(orderId: string): boolean {
    const orders = getStoredOrders();
    const order = orders.find((o) => o.id === orderId);
    if (order && order.status !== 'delivered') {
      order.status = 'cancelled';
      order.statusLabel = 'Cancelled';
      order.deliveryDateText = 'Refunded';
      saveOrders(orders);
      return true;
    }
    return false;
  },
};
