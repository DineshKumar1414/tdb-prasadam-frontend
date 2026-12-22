import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../App';
import * as api from '../../api';
import { mockApi } from '../../api';

describe('P2 – Cart and Order Form', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    mockApi.resetDatabase();
    mockApi.setDelayRange(1, 5);
    mockApi.setFailureRate(0);
  });

  it('calculates line subtotals and total ₹250 for 2 Aravana (₹100) and 1 Appam (₹50)', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Aravana Payasam (Tin)');

    const orderButtons = screen.getAllByRole('button', {
      name: /order prasadam/i,
    });
    // First item is Aravana Payasam (₹100), second is Unni Appam (₹50)
    await user.click(orderButtons[0]);
    await user.click(orderButtons[0]);
    await user.click(orderButtons[1]);

    const cart = await screen.findByRole('region', { name: /prasadam cart/i });
    expect(within(cart).getByText('₹200')).toBeInTheDocument();
    expect(within(cart).getByText('₹50')).toBeInTheDocument();
    expect(within(cart).getByTestId('cart-total')).toHaveTextContent('₹250');
  });

  it('supports incrementing, decrementing, and removing items from the cart', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Aravana Payasam (Tin)');

    const orderButtons = screen.getAllByRole('button', {
      name: /order prasadam/i,
    });
    await user.click(orderButtons[0]);

    const cart = await screen.findByRole('region', { name: /prasadam cart/i });
    expect(within(cart).getByTestId('cart-total')).toHaveTextContent('₹100');

    await user.click(
      within(cart).getByRole('button', {
        name: /increase quantity of aravana payasam/i,
      })
    );
    expect(within(cart).getByTestId('cart-total')).toHaveTextContent('₹200');

    await user.click(
      within(cart).getByRole('button', {
        name: /decrease quantity of aravana payasam/i,
      })
    );
    expect(within(cart).getByTestId('cart-total')).toHaveTextContent('₹100');

    await user.click(
      within(cart).getByRole('button', {
        name: /remove aravana payasam/i,
      })
    );
    expect(within(cart).getByText(/your cart is empty/i)).toBeInTheDocument();
  });

  it('keeps cart items after a page refresh (localStorage persistence)', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await screen.findByText('Aravana Payasam (Tin)');
    const orderButtons = screen.getAllByRole('button', {
      name: /order prasadam/i,
    });
    await user.click(orderButtons[0]);
    await user.click(orderButtons[0]);

    expect(screen.getByTestId('cart-total')).toHaveTextContent('₹200');

    // Simulate page refresh by unmounting and mounting a fresh App instance
    unmount();
    render(<App />);

    const cart = await screen.findByRole('region', { name: /prasadam cart/i });
    expect(within(cart).getByText('Aravana Payasam (Tin)')).toBeInTheDocument();
    expect(within(cart).getByTestId('cart-total')).toHaveTextContent('₹200');
  });

  it('shows inline validation messages next to each invalid field including past date', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Aravana Payasam (Tin)');
    await user.click(
      screen.getAllByRole('button', { name: /order prasadam/i })[0]
    );

    const phoneInput = screen.getByLabelText(/phone number/i);
    await user.type(phoneInput, '12345');

    const dateInput = screen.getByLabelText(/collection date/i);
    await user.clear(dateInput);
    await user.type(dateInput, '2020-01-01');

    await user.click(
      screen.getByRole('button', { name: /place prasadam order/i })
    );

    expect(screen.getByText(/devotee name is required/i)).toBeInTheDocument();
    expect(
      screen.getByText(/enter a valid 10-digit indian mobile number/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/collection date cannot be in the past/i)
    ).toBeInTheDocument();
  });

  it('loads temple counters, disables inactive counters, and validates a complete form', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Aravana Payasam (Tin)');
    await user.click(
      screen.getAllByRole('button', { name: /order prasadam/i })[0]
    );

    const counterSelect = screen.getByRole('combobox', {
      name: /collection counter/i,
    });
    const inactiveOption = within(counterSelect).getByRole('option', {
      name: /pampa base counter.*inactive/i,
    });
    expect(inactiveOption).toBeDisabled();

    await user.type(screen.getByLabelText(/devotee name/i), 'Karthik Nair');
    await user.type(screen.getByLabelText(/phone number/i), '+91 9876543210');

    await user.click(
      screen.getByRole('button', { name: /place prasadam order/i })
    );

    expect(
      screen.getByText(/order details validated for karthik nair/i)
    ).toBeInTheDocument();
  });

  it('warns on temple mismatch and disables submit until cart is cleared', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Aravana Payasam (Tin)');
    await user.click(
      screen.getAllByRole('button', { name: /order prasadam/i })[0]
    );

    await user.selectOptions(
      screen.getByRole('combobox', { name: /select temple/i }),
      'temple-guruvayur'
    );

    await waitFor(() => {
      expect(
        screen.getByText(/your cart contains items from a different temple/i)
      ).toBeInTheDocument();
    });

    expect(
      screen.getByRole('button', { name: /place prasadam order/i })
    ).toBeDisabled();
  });

  it('recovers when getCounters fails and user clicks Retry', async () => {
    const user = userEvent.setup();
    const countersSpy = vi
      .spyOn(api, 'getCounters')
      .mockRejectedValueOnce(new Error('Counter service down'));

    render(<App />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/counter service down/i);

    countersSpy.mockRestore();
    await user.click(screen.getByRole('button', { name: /^retry$/i }));

    await waitFor(() => {
      expect(
        screen.getByRole('combobox', { name: /collection counter/i })
      ).toBeInTheDocument();
    });
  });
});
