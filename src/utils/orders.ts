import { storage } from './storage';

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered';

export interface StoredOrder {
  id: string;
  restaurantName: string;
  items: string[];
  total: number;
  status: OrderStatus;
  estimatedTime: number;
  timestamp: number;
}

const ORDERS_KEY = 'userOrders';
const HISTORY_KEY = 'paymentHistory';

const read = <T,>(key: string): T[] => {
  try {
    return JSON.parse(storage.getItem(key) || '[]') as T[];
  } catch {
    return [];
  }
};

/** Saves a paid dish as an order (shown on the Orders tab) and as a wallet transaction. */
export const recordFoodPurchase = (food: { name: string; price: number; restaurant: string }) => {
  const now = Date.now();
  const order: StoredOrder = {
    id: `ord_${now}`,
    restaurantName: food.restaurant,
    items: [food.name],
    total: food.price,
    status: 'preparing',
    estimatedTime: 12,
    timestamp: now,
  };
  storage.setItem(ORDERS_KEY, JSON.stringify([order, ...read<StoredOrder>(ORDERS_KEY)]));

  const payment = {
    id: `payment_${now}`,
    type: 'food_order' as const,
    amount: food.price,
    reference: order.id,
    timestamp: now,
  };
  storage.setItem(HISTORY_KEY, JSON.stringify([payment, ...read(HISTORY_KEY)]));
  return order;
};

/** A couple of finished orders so the Orders tab isn't empty at the start of a demo. */
export const seedDemoOrders = () => {
  const day = 24 * 60 * 60 * 1000;
  const past: StoredOrder[] = [
    {
      id: 'ord_demo_2',
      restaurantName: 'Attees',
      items: ['Beef Suya'],
      total: 500,
      status: 'delivered',
      estimatedTime: 0,
      timestamp: Date.now() - day,
    },
    {
      id: 'ord_demo_1',
      restaurantName: 'Abula Spot',
      items: ['Jollof Rice + Chicken', 'Zobo Drink'],
      total: 1050,
      status: 'delivered',
      estimatedTime: 0,
      timestamp: Date.now() - 3 * day,
    },
  ];
  storage.setItem(ORDERS_KEY, JSON.stringify(past));
};
