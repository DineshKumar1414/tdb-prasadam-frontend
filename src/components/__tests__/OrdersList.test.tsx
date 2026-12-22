import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../App';
import * as api from '../../api';
import { mockApi } from '../../api';

describe('P4 – Staff Orders List, URL Sync & Cancellation', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState(null, '', '/');
    mockApi.resetDatabase();
    mockApi.setDelayRange(1, 5);
    mockApi.setFailureRate(0);
  });

  it('navigates to Staff Orders and lists orders with date, devotee, items, total, and status', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /staff orders/i }));

    expect(
      await screen.findByText(/counter staff orders lookup/i)
    ).toBeInTheDocument();

    expect(await screen.findByText('PRS-2026-100100')).toBeInTheDocument();
    expect(screen.getByText('Aravind Menon')).toBeInTheDocument();
  });

  it('filtering by status shows only matching orders and resets back to page 1', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /staff orders/i }));
    await screen.findByText('PRS-2026-100100');

    // Go to page 2 first
    await user.click(screen.getByRole('button', { name: /next page/i }));
    await waitFor(() => {
      expect(window.location.search).toContain('page=2');
    });

    // Filter by status -> should reset to page 1 and show only CONFIRMED
    await user.selectOptions(
      screen.getByLabelText(/filter by status/i),
      'CONFIRMED'
    );

    await waitFor(() => {
      expect(window.location.search).toContain('status=CONFIRMED');
      expect(window.location.search).not.toContain('page=2');
    });

    const orderArticles = screen.getAllByRole('article');
    expect(orderArticles.length).toBeGreaterThan(0);
    for (const article of orderArticles) {
      expect(within(article).getByText('CONFIRMED')).toBeInTheDocument();
    }
  });

  it('preserves filters and current page across a page refresh', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(screen.getByRole('button', { name: /staff orders/i }));
    await screen.findByText('PRS-2026-100100');

    await user.selectOptions(
      screen.getByLabelText(/filter by status/i),
      'CONFIRMED'
    );
    await waitFor(() => {
      expect(window.location.search).toContain('status=CONFIRMED');
    });

    await user.click(screen.getByRole('button', { name: /next page/i }));
    await waitFor(() => {
      expect(window.location.search).toContain('page=2');
    });

    // Simulate page refresh
    unmount();
    render(<App />);

    expect(
      await screen.findByLabelText(/filter by status/i)
    ).toHaveValue('CONFIRMED');
    expect(
      await screen.findByText((_, el) => el?.textContent === 'Page 2 of 4 (32 total orders)')
    ).toBeInTheDocument();
  });

  it('cancels an order after confirmation and updates status to CANCELLED without reload', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /staff orders/i }));
    const firstOrderId = 'PRS-2026-100100';
    await screen.findByText(firstOrderId);

    const firstArticle = screen
      .getByText(firstOrderId)
      .closest('article')!;
    expect(within(firstArticle).getByText('CONFIRMED')).toBeInTheDocument();

    await user.click(
      within(firstArticle).getByRole('button', { name: /cancel order/i })
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent(firstOrderId);

    await user.click(
      within(dialog).getByRole('button', { name: /confirm cancel/i })
    );

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    expect(within(firstArticle).getByText('CANCELLED')).toBeInTheDocument();
    expect(
      within(firstArticle).queryByRole('button', { name: /cancel order/i })
    ).not.toBeInTheDocument();
  });

  it('supports Escape key dismissal and retries when getOrders fails', async () => {
    const user = userEvent.setup();
    const getOrdersSpy = vi
      .spyOn(api, 'getOrders')
      .mockRejectedValueOnce(new Error('Orders API down'));

    render(<App />);
    await user.click(screen.getByRole('button', { name: /staff orders/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/orders api down/i);

    getOrdersSpy.mockRestore();
    await user.click(screen.getByRole('button', { name: /try again/i }));

    await screen.findByText('PRS-2026-100100');

    // Open cancel dialog and close with Escape
    const firstArticle = screen
      .getByText('PRS-2026-100100')
      .closest('article')!;
    await user.click(
      within(firstArticle).getByRole('button', { name: /cancel order/i })
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('searches orders by phone number', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /staff orders/i }));
    await screen.findByText('PRS-2026-100100');

    const phoneSearch = screen.getByLabelText(/search by phone number/i);
    await user.type(phoneSearch, '9810000000');

    await waitFor(() => {
      expect(window.location.search).toContain('phone=9810000000');
    });
    expect(screen.getByText('PRS-2026-100100')).toBeInTheDocument();
  });
});
