import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../App';
import * as api from '../../api';
import { mockApi } from '../../api';

describe('P1 – Temple Selector & Prasadam Items List', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockApi.resetDatabase();
    mockApi.setDelayRange(1, 5);
    mockApi.setFailureRate(0);
  });

  it('loads temples and displays prasadam items with prices in rupees', async () => {
    render(<App />);

    expect(
      await screen.findByText('Aravana Payasam (Tin)')
    ).toBeInTheDocument();
    expect(screen.getByText('₹100')).toBeInTheDocument();
    expect(screen.getByText('Unni Appam (Packet of 7)')).toBeInTheDocument();
    expect(screen.getByText('₹50')).toBeInTheDocument();
  });

  it("typing 'ara' shows 'Aravana' and hides items that don't match", async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Aravana Payasam (Tin)');

    const searchInput = screen.getByLabelText(/search prasadam items by name/i);
    await user.type(searchInput, 'ara');

    expect(screen.getByText('Aravana Payasam (Tin)')).toBeInTheDocument();
    expect(
      screen.queryByText('Unni Appam (Packet of 7)')
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/Showing 2 of 9 prasadam items/i)
    ).toBeInTheDocument();
  });

  it('shows a no-match message when search matches nothing and allows clearing', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Aravana Payasam (Tin)');

    const searchInput = screen.getByLabelText(/search prasadam items by name/i);
    await user.type(searchInput, 'nonexistentitem');

    expect(
      screen.getByText(/No prasadam items match "nonexistentitem"/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^clear search$/i }));
    expect(screen.getByText('Unni Appam (Packet of 7)')).toBeInTheDocument();
  });

  it('marks inactive items as unavailable and disables ordering for them', async () => {
    render(<App />);

    await screen.findByText('Makaravilakku Special Aravana');

    expect(screen.getByText('Inactive')).toBeInTheDocument();
    const unavailableBtn = screen.getByRole('button', {
      name: /not available/i,
    });
    expect(unavailableBtn).toBeDisabled();
    expect(unavailableBtn).toHaveAttribute('aria-disabled', 'true');
  });

  it('shows an error with Try Again on failed temple load and recovers on retry', async () => {
    const user = userEvent.setup();
    mockApi.setFailureRate(1);

    render(<App />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/unable to load temples/i);

    mockApi.setFailureRate(0);
    await user.click(screen.getByRole('button', { name: /try again/i }));

    expect(
      await screen.findByText('Aravana Payasam (Tin)')
    ).toBeInTheDocument();
  });

  it('shows an error with Try Again when getItems fails and recovers on retry', async () => {
    const user = userEvent.setup();
    const getItemsSpy = vi
      .spyOn(api, 'getItems')
      .mockRejectedValueOnce(new Error('Items service unavailable'));

    render(<App />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/failed to load prasadam items/i);
    expect(alert).toHaveTextContent(/items service unavailable/i);

    getItemsSpy.mockRestore();
    await user.click(screen.getByRole('button', { name: /try again/i }));

    expect(
      await screen.findByText('Aravana Payasam (Tin)')
    ).toBeInTheDocument();
  });

  it('loads new prasadam items and resets search query when switching temples', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Aravana Payasam (Tin)');

    const searchInput = screen.getByLabelText(/search prasadam items by name/i);
    await user.type(searchInput, 'Aravana');
    expect(searchInput).toHaveValue('Aravana');

    const templeSelect = screen.getByRole('combobox', { name: /select temple/i });
    await user.selectOptions(templeSelect, 'temple-guruvayur');

    await waitFor(() => {
      expect(screen.getByText('Palpayasam (500ml)')).toBeInTheDocument();
    });
    expect(
      screen.getByLabelText(/search prasadam items by name/i)
    ).toHaveValue('');
    expect(
      screen.queryByText('Aravana Payasam (Tin)')
    ).not.toBeInTheDocument();
  });

  it('ignores stale getItems responses when switching temples rapidly', async () => {
    const user = userEvent.setup();
    let resolveSlowFirstTemple!: (value: api.MockApiNetworkError | never[]) => void;

    const originalGetItems = mockApi.getItems.bind(mockApi);
    let callCount = 0;

    vi.spyOn(api, 'getItems').mockImplementation((templeId: string) => {
      callCount += 1;
      if (callCount === 1) {
        return originalGetItems(templeId);
      }
      if (templeId === 'temple-chottanikkara') {
        return new Promise((resolve) => {
          resolveSlowFirstTemple = resolve as unknown as (
            value: api.MockApiNetworkError | never[]
          ) => void;
        });
      }
      return originalGetItems(templeId);
    });

    render(<App />);
    await screen.findByText('Aravana Payasam (Tin)');

    const templeSelect = screen.getByRole('combobox', { name: /select temple/i });
    // Trigger slow request for Chottanikkara, then immediately switch to Guruvayur
    await user.selectOptions(templeSelect, 'temple-chottanikkara');
    await user.selectOptions(templeSelect, 'temple-guruvayur');

    expect(await screen.findByText('Palpayasam (500ml)')).toBeInTheDocument();

    // Resolve the stale Chottanikkara request after Guruvayur already loaded
    resolveSlowFirstTemple([]);

    await waitFor(() => {
      expect(screen.getByText('Palpayasam (500ml)')).toBeInTheDocument();
    });
  });

  it('renders an empty state when no temples are returned', async () => {
    vi.spyOn(api, 'getTemples').mockResolvedValueOnce([]);

    render(<App />);

    expect(
      await screen.findByText(/no temples available at the moment/i)
    ).toBeInTheDocument();
  });
});
