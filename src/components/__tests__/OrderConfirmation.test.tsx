import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../App';
import * as api from '../../api';
import { mockApi } from '../../api';

async function setupFilledOrder(user: ReturnType<typeof userEvent.setup>) {
  await screen.findByText('Aravana Payasam (Tin)');

  const orderButtons = screen.getAllByRole('button', {
    name: /order prasadam/i,
  });
  await user.click(orderButtons[0]); // 1 Aravana (₹100)
  await user.click(orderButtons[0]); // 2 Aravana (₹200)
  await user.click(orderButtons[1]); // 1 Unni Appam (₹50)

  await user.type(screen.getByLabelText(/devotee name/i), 'Meera Krishnan');
  await user.type(screen.getByLabelText(/phone number/i), '9876543210');
}

describe('P3 – Order Confirmation & Idempotency', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    mockApi.resetDatabase();
    mockApi.setDelayRange(1, 5);
    mockApi.setFailureRate(0);
  });

  it('double-clicking Place order creates exactly one order', async () => {
    const user = userEvent.setup();
    const originalCreateOrder = mockApi.createOrder.bind(mockApi);
    let resolvePendingOrder!: (order: Awaited<ReturnType<typeof originalCreateOrder>>) => void;

    const createOrderSpy = vi
      .spyOn(api, 'createOrder')
      .mockImplementation((req) => {
        return new Promise((resolve) => {
          resolvePendingOrder = () => {
            originalCreateOrder(req).then(resolve);
          };
        });
      });

    render(<App />);
    await setupFilledOrder(user);

    const submitButton = screen.getByRole('button', {
      name: /place prasadam order/i,
    });

    await user.dblClick(submitButton);

    expect(createOrderSpy).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole('button', { name: /placing order/i })
    ).toBeDisabled();

    resolvePendingOrder(undefined as never);

    expect(
      await screen.findByText(/prasadam pre-order confirmed/i)
    ).toBeInTheDocument();
    expect(createOrderSpy).toHaveBeenCalledTimes(1);
  });

  it('preserves cart and form values on failure and succeeds on retry', async () => {
    const user = userEvent.setup();
    const createOrderSpy = vi
      .spyOn(api, 'createOrder')
      .mockRejectedValueOnce(new Error('Simulated gateway timeout'));

    render(<App />);
    await setupFilledOrder(user);

    await user.click(
      screen.getByRole('button', { name: /place prasadam order/i })
    );

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/order submission failed/i);
    expect(alert).toHaveTextContent(/simulated gateway timeout/i);

    // Cart and form values remain intact
    const cart = screen.getByRole('region', { name: /prasadam cart/i });
    expect(within(cart).getByTestId('cart-total')).toHaveTextContent('₹250');
    expect(screen.getByLabelText(/devotee name/i)).toHaveValue(
      'Meera Krishnan'
    );
    expect(screen.getByLabelText(/phone number/i)).toHaveValue('9876543210');

    // Retry succeeds
    createOrderSpy.mockRestore();
    await user.click(
      screen.getByRole('button', { name: /place prasadam order/i })
    );

    expect(
      await screen.findByText(/prasadam pre-order confirmed/i)
    ).toBeInTheDocument();
    expect(screen.getByTestId('confirmation-total')).toHaveTextContent('₹250');
  });

  it('displays order number, counter, total, empties the cart, and allows ordering again', async () => {
    const user = userEvent.setup();
    render(<App />);
    await setupFilledOrder(user);

    await user.click(
      screen.getByRole('button', { name: /place prasadam order/i })
    );

    const confirmation = await screen.findByRole('region', {
      name: /order confirmation/i,
    });
    expect(within(confirmation).getByText(/^PRS-/)).toBeInTheDocument();
    expect(
      within(confirmation).getByText(/sannidhanam main counter 1/i)
    ).toBeInTheDocument();
    expect(
      within(confirmation).getByTestId('confirmation-total')
    ).toHaveTextContent('₹250');

    // Cart in localStorage is emptied
    await waitFor(() => {
      expect(localStorage.getItem('tdb_prasadam_cart_v1')).toBe('[]');
    });

    // Returning to catalog shows empty cart
    await user.click(
      within(confirmation).getByRole('button', { name: /order more prasadam/i })
    );

    const cart = await screen.findByRole('region', { name: /prasadam cart/i });
    expect(within(cart).getByText(/your cart is empty/i)).toBeInTheDocument();
  });
});
