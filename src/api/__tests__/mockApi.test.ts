import { describe, it, expect, beforeEach } from 'vitest';
import {
  mockApi,
  getTemples,
  getItems,
  getCounters,
  createOrder,
  getOrders,
  cancelOrder,
} from '../index';

describe('Prasadam Mock API Service', () => {
  beforeEach(() => {
    mockApi.resetDatabase();
    mockApi.setDelayRange(1, 5);
    mockApi.setFailureRate(0);
  });

  it('lists seeded temples', async () => {
    const temples = await getTemples();
    expect(temples.length).toBeGreaterThanOrEqual(2);
    expect(temples[0]).toHaveProperty('id');
    expect(temples[0]).toHaveProperty('name');
  });

  it('lists 8-10 prasadam items per temple', async () => {
    const temples = await getTemples();
    for (const temple of temples) {
      const items = await getItems(temple.id);
      expect(items.length).toBeGreaterThanOrEqual(8);
      expect(items.length).toBeLessThanOrEqual(10);
      expect(items[0]).toHaveProperty('price');
      expect(items[0]).toHaveProperty('active');
    }
  });

  it('lists at least 2 collection counters per temple', async () => {
    const temples = await getTemples();
    for (const temple of temples) {
      const counters = await getCounters(temple.id);
      expect(counters.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('lists around 50 seeded orders with pagination and filtering', async () => {
    const allOrders = await getOrders({ page: 1, limit: 100 });
    expect(allOrders.total).toBeGreaterThanOrEqual(50);

    const page1 = await getOrders({ page: 1, limit: 10 });
    expect(page1.orders).toHaveLength(10);
    expect(page1.totalPages).toBeGreaterThanOrEqual(5);

    const confirmed = await getOrders({ status: 'CONFIRMED', page: 1, limit: 100 });
    expect(confirmed.orders.every((o) => o.status === 'CONFIRMED')).toBe(true);
  });

  it('creates an order with valid active items and counter', async () => {
    const temples = await getTemples();
    const items = await getItems(temples[0].id);
    const counters = await getCounters(temples[0].id);

    const activeItem = items.find((i) => i.active)!;
    const activeCounter = counters.find((c) => c.active)!;

    const created = await createOrder({
      templeId: temples[0].id,
      counterId: activeCounter.id,
      devoteeName: 'Karthik Nair',
      phoneNumber: '9876543210',
      collectionDate: '2026-12-25',
      items: [{ itemId: activeItem.id, quantity: 2 }],
    });

    expect(created.id).toMatch(/^PRS-/);
    expect(created.totalAmount).toBe(activeItem.price * 2);
    expect(created.status).toBe('CONFIRMED');
  });

  it('rejects inactive prasadam items when creating an order', async () => {
    const temples = await getTemples();
    const items = await getItems(temples[0].id);
    const counters = await getCounters(temples[0].id);

    const inactiveItem = items.find((i) => !i.active)!;
    const activeCounter = counters.find((c) => c.active)!;

    await expect(
      createOrder({
        templeId: temples[0].id,
        counterId: activeCounter.id,
        devoteeName: 'Karthik Nair',
        phoneNumber: '9876543210',
        collectionDate: '2026-12-25',
        items: [{ itemId: inactiveItem.id, quantity: 1 }],
      })
    ).rejects.toThrow(/inactive/i);
  });

  it('cancels an existing order', async () => {
    const { orders } = await getOrders({ status: 'CONFIRMED', limit: 1 });
    const target = orders[0];

    const cancelled = await cancelOrder(target.id);
    expect(cancelled.status).toBe('CANCELLED');
  });

  it('simulates network failures when failureRate is 1', async () => {
    mockApi.setFailureRate(1);
    await expect(getTemples()).rejects.toThrow(/Network request failed/i);
  });
});
