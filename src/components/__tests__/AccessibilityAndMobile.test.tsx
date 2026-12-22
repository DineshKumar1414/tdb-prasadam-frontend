import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../App';
import { mockApi } from '../../api';

describe('P5 – Mobile (360px) & Keyboard-Only Accessibility', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    window.history.replaceState(null, '', '/');
    mockApi.resetDatabase();
    mockApi.setDelayRange(1, 5);
    mockApi.setFailureRate(0);
  });

  it('completes the entire ordering flow using only the keyboard (no mouse)', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Aravana Payasam (Tin)');

    // Focus first "Order Prasadam" button via Tab and activate with Enter
    const firstOrderBtn = screen.getAllByRole('button', {
      name: /order prasadam/i,
    })[0];
    firstOrderBtn.focus();
    expect(firstOrderBtn).toHaveFocus();
    await user.keyboard('{Enter}');

    // Verify item was added to cart
    const cart = await screen.findByRole('region', { name: /prasadam cart/i });
    expect(within(cart).getByTestId('cart-total')).toHaveTextContent('₹100');

    // Navigate to Devotee Name, Phone Number, and submit using Tab + Enter only
    const nameInput = screen.getByLabelText(/devotee name/i);
    nameInput.focus();
    await user.type(nameInput, 'Arjun Menon');

    await user.tab();
    const phoneInput = screen.getByLabelText(/phone number/i);
    expect(phoneInput).toHaveFocus();
    await user.type(phoneInput, '9876543210');

    await user.tab();
    const counterSelect = screen.getByLabelText(/collection counter/i);
    expect(counterSelect).toHaveFocus();

    await user.tab();
    const dateInput = screen.getByLabelText(/collection date/i);
    expect(dateInput).toHaveFocus();

    await user.tab();
    const submitBtn = screen.getByRole('button', {
      name: /place prasadam order/i,
    });
    expect(submitBtn).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(
      await screen.findByText(/prasadam pre-order confirmed/i)
    ).toBeInTheDocument();
  });

  it('finds all form fields by accessible labels and announces/focuses validation errors', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Aravana Payasam (Tin)');
    await user.click(
      screen.getAllByRole('button', { name: /order prasadam/i })[0]
    );

    const nameField = screen.getByLabelText(/devotee name/i);
    const phoneField = screen.getByLabelText(/phone number/i);
    const counterField = screen.getByLabelText(/collection counter/i);
    const dateField = screen.getByLabelText(/collection date/i);

    expect(nameField).toBeInTheDocument();
    expect(phoneField).toBeInTheDocument();
    expect(counterField).toBeInTheDocument();
    expect(dateField).toBeInTheDocument();

    // Submit empty form to trigger validation
    await user.click(
      screen.getByRole('button', { name: /place prasadam order/i })
    );

    expect(nameField).toHaveAttribute('aria-invalid', 'true');
    expect(nameField).toHaveAttribute('aria-describedby', 'devotee-name-error');
    expect(nameField).toHaveFocus();

    const alerts = screen.getAllByRole('alert');
    expect(alerts.length).toBeGreaterThanOrEqual(2);
  });

  it('renders cleanly at 360px viewport width with no horizontal overflow and shows mobile cart bar', async () => {
    const user = userEvent.setup();
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 360,
    });
    window.dispatchEvent(new Event('resize'));

    render(<App />);

    await screen.findByText('Aravana Payasam (Tin)');
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(360);

    await user.click(
      screen.getAllByRole('button', { name: /order prasadam/i })[0]
    );

    expect(
      screen.getByLabelText(/mobile cart summary/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /view cart & checkout/i })
    ).toBeInTheDocument();
  });

  it('provides a skip-to-main-content link for keyboard navigation', () => {
    render(<App />);
    const skipLink = screen.getByRole('link', {
      name: /skip to main content/i,
    });
    expect(skipLink).toHaveAttribute('href', '#main-content');
  });
});
