import {
  Temple,
  PrasadamItem,
  CollectionCounter,
  Order,
  CreateOrderRequest,
  GetOrdersQuery,
  PaginatedOrdersResponse,
} from '../types';
import {
  INITIAL_TEMPLES,
  INITIAL_ITEMS,
  INITIAL_COUNTERS,
  generateSeedOrders,
} from './mockData';

export class MockApiNetworkError extends Error {
  constructor(
    message = 'Network request failed. Please check your connection and try again.'
  ) {
    super(message);
    this.name = 'MockApiNetworkError';
  }
}

class MockApiService {
  private temples: Temple[] = [...INITIAL_TEMPLES];
  private items: PrasadamItem[] = [...INITIAL_ITEMS];
  private counters: CollectionCounter[] = [...INITIAL_COUNTERS];
  private orders: Order[] = generateSeedOrders();
  private failureRate: number = 0.1; // Default 10%
  private minDelayMs: number = 200;
  private maxDelayMs: number = 1000;

  /**
   * Configure the failure rate (0..1). Set to 0 for deterministic tests.
   */
  public setFailureRate(rate: number): void {
    this.failureRate = Math.max(0, Math.min(1, rate));
  }

  public getFailureRate(): number {
    return this.failureRate;
  }

  /**
   * Set custom simulated delay range (ms).
   */
  public setDelayRange(minMs: number, maxMs: number): void {
    this.minDelayMs = minMs;
    this.maxDelayMs = maxMs;
  }

  /**
   * Reset in-memory database to original seed state.
   */
  public resetDatabase(): void {
    this.temples = [...INITIAL_TEMPLES];
    this.items = [...INITIAL_ITEMS];
    this.counters = [...INITIAL_COUNTERS];
    this.orders = generateSeedOrders();
  }

  /**
   * Simulates network latency (200-1000 ms by default) and configurable failure rate.
   */
  private async simulateNetwork(): Promise<void> {
    const delay =
      Math.floor(Math.random() * (this.maxDelayMs - this.minDelayMs + 1)) +
      this.minDelayMs;
    await new Promise((resolve) => setTimeout(resolve, delay));

    if (Math.random() < this.failureRate) {
      throw new MockApiNetworkError();
    }
  }

  /**
   * List temples
   */
  public async getTemples(): Promise<Temple[]> {
    await this.simulateNetwork();
    return [...this.temples];
  }

  /**
   * A temple's prasadam items
   */
  public async getItems(templeId: string): Promise<PrasadamItem[]> {
    await this.simulateNetwork();
    const temple = this.temples.find((t) => t.id === templeId);
    if (!temple) {
      throw new Error(`Temple with ID '${templeId}' not found.`);
    }
    return this.items.filter((item) => item.templeId === templeId);
  }

  /**
   * A temple's collection counters
   */
  public async getCounters(templeId: string): Promise<CollectionCounter[]> {
    await this.simulateNetwork();
    const temple = this.temples.find((t) => t.id === templeId);
    if (!temple) {
      throw new Error(`Temple with ID '${templeId}' not found.`);
    }
    return this.counters.filter((counter) => counter.templeId === templeId);
  }

  /**
   * Place an order with one or more prasadam items
   */
  public async createOrder(request: CreateOrderRequest): Promise<Order> {
    await this.simulateNetwork();

    if (!request.templeId) {
      throw new Error('Temple ID is required.');
    }
    if (!request.counterId) {
      throw new Error('Collection counter ID is required.');
    }
    if (!request.devoteeName || !request.devoteeName.trim()) {
      throw new Error('Devotee name is required.');
    }
    if (!request.phoneNumber || !request.phoneNumber.trim()) {
      throw new Error('Phone number is required.');
    }
    if (!request.collectionDate) {
      throw new Error('Collection date is required.');
    }
    if (!request.items || request.items.length === 0) {
      throw new Error('Order must contain at least one prasadam item.');
    }

    const temple = this.temples.find((t) => t.id === request.templeId);
    if (!temple) {
      throw new Error(`Temple '${request.templeId}' not found.`);
    }

    const counter = this.counters.find(
      (c) => c.id === request.counterId && c.templeId === request.templeId
    );
    if (!counter) {
      throw new Error(`Collection counter '${request.counterId}' not found for temple.`);
    }
    if (!counter.active) {
      throw new Error(`Collection counter '${counter.name}' is currently inactive.`);
    }

    const orderItems = request.items.map((reqItem) => {
      const prasadam = this.items.find(
        (p) => p.id === reqItem.itemId && p.templeId === request.templeId
      );
      if (!prasadam) {
        throw new Error(`Prasadam item with ID '${reqItem.itemId}' not found.`);
      }
      if (!prasadam.active) {
        throw new Error(`Prasadam item '${prasadam.name}' is inactive and cannot be ordered.`);
      }
      if (reqItem.quantity <= 0) {
        throw new Error(`Quantity for '${prasadam.name}' must be at least 1.`);
      }
      return {
        itemId: prasadam.id,
        itemName: prasadam.name,
        price: prasadam.price,
        quantity: reqItem.quantity,
        subtotal: prasadam.price * reqItem.quantity,
      };
    });

    const totalAmount = orderItems.reduce((sum, item) => sum + item.subtotal, 0);
    const newOrderId = `PRS-${new Date().getFullYear()}-${Math.floor(
      100000 + Math.random() * 900000
    )}`;

    const newOrder: Order = {
      id: newOrderId,
      templeId: temple.id,
      templeName: temple.name,
      counterId: counter.id,
      counterName: counter.name,
      devoteeName: request.devoteeName.trim(),
      phoneNumber: request.phoneNumber.trim(),
      collectionDate: request.collectionDate,
      items: orderItems,
      totalAmount,
      status: 'CONFIRMED',
      createdAt: new Date().toISOString(),
    };

    this.orders.unshift(newOrder);
    return { ...newOrder };
  }

  /**
   * List orders, with filters and pages
   */
  public async getOrders(query: GetOrdersQuery = {}): Promise<PaginatedOrdersResponse> {
    await this.simulateNetwork();

    let filtered = [...this.orders];

    if (query.templeId) {
      filtered = filtered.filter((order) => order.templeId === query.templeId);
    }

    if (query.date) {
      filtered = filtered.filter((order) => order.collectionDate === query.date);
    }

    if (query.status && query.status !== 'ALL') {
      const targetStatus = query.status.toUpperCase();
      filtered = filtered.filter((order) => order.status === targetStatus);
    }

    if (query.phoneNumber && query.phoneNumber.trim()) {
      const cleanSearch = query.phoneNumber.trim();
      filtered = filtered.filter((order) => order.phoneNumber.includes(cleanSearch));
    }

    const total = filtered.length;
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, query.limit || 10);
    const totalPages = Math.ceil(total / limit) || 1;

    const startIndex = (page - 1) * limit;
    const paginatedOrders = filtered.slice(startIndex, startIndex + limit);

    return {
      orders: paginatedOrders,
      total,
      page,
      limit,
      totalPages,
    };
  }

  /**
   * Cancel an order
   */
  public async cancelOrder(orderId: string): Promise<Order> {
    await this.simulateNetwork();

    const orderIndex = this.orders.findIndex((o) => o.id === orderId);
    if (orderIndex === -1) {
      throw new Error(`Order with ID '${orderId}' not found.`);
    }

    const order = this.orders[orderIndex];
    if (order.status === 'CANCELLED') {
      throw new Error(`Order '${orderId}' is already cancelled.`);
    }

    const updatedOrder: Order = {
      ...order,
      status: 'CANCELLED',
    };

    this.orders[orderIndex] = updatedOrder;
    return { ...updatedOrder };
  }
}

export const mockApi = new MockApiService();

export const getTemples = () => mockApi.getTemples();
export const getItems = (templeId: string) => mockApi.getItems(templeId);
export const getCounters = (templeId: string) => mockApi.getCounters(templeId);
export const createOrder = (request: CreateOrderRequest) => mockApi.createOrder(request);
export const getOrders = (query?: GetOrdersQuery) => mockApi.getOrders(query);
export const cancelOrder = (orderId: string) => mockApi.cancelOrder(orderId);
