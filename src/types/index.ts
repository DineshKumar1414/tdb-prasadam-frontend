export interface Temple {
  id: string;
  name: string;
  location: string;
  deity: string;
}

export interface PrasadamItem {
  id: string;
  templeId: string;
  name: string;
  description: string;
  price: number; // in INR (₹)
  active: boolean;
}

export interface CollectionCounter {
  id: string;
  templeId: string;
  name: string;
  location: string;
  timings: string;
  active: boolean;
}

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';

export interface OrderItem {
  itemId: string;
  itemName: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: string;
  templeId: string;
  templeName: string;
  counterId: string;
  counterName: string;
  devoteeName: string;
  phoneNumber: string;
  collectionDate: string; // YYYY-MM-DD
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: string; // ISO date string
}

export interface CreateOrderRequest {
  templeId: string;
  counterId: string;
  devoteeName: string;
  phoneNumber: string;
  collectionDate: string;
  items: {
    itemId: string;
    quantity: number;
  }[];
}

export interface GetOrdersQuery {
  templeId?: string;
  date?: string;
  status?: string;
  phoneNumber?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedOrdersResponse {
  orders: Order[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CartItem {
  item: PrasadamItem;
  quantity: number;
}
