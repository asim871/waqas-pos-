
export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  CASHIER = 'CASHIER'
}

export enum PaymentMethod {
  CASH = 'CASH',
  CARD = 'CARD',
  ONLINE = 'ONLINE'
}

export enum OrderType {
  DINE_IN = 'DINE_IN',
  TAKEAWAY = 'TAKEAWAY',
  DELIVERY = 'DELIVERY'
}

export enum OrderStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export interface MenuItem {
  id: string;
  name: string;
  urduName: string;
  price: number;
  category: string;
  image?: string;
  stock: number;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface Order {
  id: string;
  billNumber: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod?: PaymentMethod;
  orderType: OrderType;
  status: OrderStatus;
  tableNumber?: string;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  cashierName: string;
  timestamp: number;
  paidAmount?: number;
  balance?: number;
}

export interface SecurityLog {
  id: string;
  timestamp: number;
  user: string;
  action: string;
  details: string;
  severity: 'low' | 'medium' | 'high';
}

export interface Category {
  id: string;
  name: string;
  urduName: string;
  icon: string;
}

export interface User {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
}

export type Language = 'en' | 'ur';
