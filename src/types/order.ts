export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PREPARING = 'PREPARING',
  READY = 'READY',
  IN_DELIVERY = 'IN_DELIVERY',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum OrderType {
  DINE_IN = 'DINE_IN',
  TAKEOUT = 'TAKEOUT',
  DELIVERY = 'DELIVERY',
}

export interface OrderItem {
  menuItemId: string;
  quantity: number;
  priceAtOrder: number;
  notes?: string;
}

export interface Order {
  id: string;
  restaurantId: string;
  customerId: string | null;
  orderType: OrderType;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  serviceFee: number;
  deliveryFee: number;
  discount: number;
  total: number;
  deliveryAddress?: string;
  notes?: string;
  scheduledFor?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderData {
  customerId?: string | null;
  orderType: OrderType;
  items: OrderItem[];
  serviceFee?: number;
  deliveryFee?: number;
  discount?: number;
  deliveryAddress?: string;
  notes?: string;
  scheduledFor?: string;
}
