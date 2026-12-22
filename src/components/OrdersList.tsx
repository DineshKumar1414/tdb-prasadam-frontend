import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Phone,
  RefreshCw,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { cancelOrder, getOrders } from '../api';
import { Order, OrderStatus } from '../types';

const PAGE_LIMIT = 8;

const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  CONFIRMED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  PENDING: 'bg-saffron-50 text-saffron-800 border-saffron-200',
  CANCELLED: 'bg-red-50 text-red-800 border-red-200',
};

function readInitialFiltersFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const rawStatus = (params.get('status') || 'ALL').toUpperCase();
  const validStatuses = ['ALL', 'CONFIRMED', 'PENDING', 'CANCELLED'];
  const status = validStatuses.includes(rawStatus) ? rawStatus : 'ALL';

  const date = params.get('date') || '';
  const phone = params.get('phone') || '';
  const parsedPage = Number.parseInt(params.get('page') || '1', 10);
  const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  return { status, date, phone, page };
}

export function OrdersList() {
  const initial = readInitialFiltersFromUrl();

  const [statusFilter, setStatusFilter] = useState<string>(initial.status);
  const [dateFilter, setDateFilter] = useState<string>(initial.date);
  const [phoneSearch, setPhoneSearch] = useState<string>(initial.phone);
  const [page, setPage] = useState<number>(initial.page);

  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null);
  const [cancelling, setCancelling] = useState<boolean>(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const ordersRequestIdRef = useRef(0);

  // Sync filters and page to URL query parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    params.set('view', 'orders');

    if (statusFilter && statusFilter !== 'ALL') {
      params.set('status', statusFilter);
    } else {
      params.delete('status');
    }

    if (dateFilter) {
      params.set('date', dateFilter);
    } else {
      params.delete('date');
    }

    if (phoneSearch.trim()) {
      params.set('phone', phoneSearch.trim());
    } else {
      params.delete('phone');
    }

    if (page > 1) {
      params.set('page', String(page));
    } else {
      params.delete('page');
    }

    const nextSearch = params.toString();
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}`;
    window.history.replaceState(null, '', nextUrl);
  }, [statusFilter, dateFilter, phoneSearch, page]);

  const fetchOrders = useCallback(async () => {
    const requestId = ++ordersRequestIdRef.current;
    setLoading(true);
    setError(null);

    try {
      const res = await getOrders({
        status: statusFilter,
        date: dateFilter || undefined,
        phoneNumber: phoneSearch.trim() || undefined,
        page,
        limit: PAGE_LIMIT,
      });

      if (requestId !== ordersRequestIdRef.current) return;
      setOrders(res.orders);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch (err) {
      if (requestId !== ordersRequestIdRef.current) return;
      setError(err instanceof Error ? err.message : 'Failed to load orders.');
    } finally {
      if (requestId === ordersRequestIdRef.current) {
        setLoading(false);
      }
    }
  }, [statusFilter, dateFilter, phoneSearch, page]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Dismiss cancellation dialog with Escape key
  useEffect(() => {
    if (!orderToCancel) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !cancelling) {
        setOrderToCancel(null);
        setCancelError(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [orderToCancel, cancelling]);

  const handleStatusChange = (nextStatus: string) => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  const handleDateChange = (nextDate: string) => {
    setDateFilter(nextDate);
    setPage(1);
  };

  const handlePhoneChange = (nextPhone: string) => {
    setPhoneSearch(nextPhone);
    setPage(1);
  };

  const handleClearFilters = () => {
    setStatusFilter('ALL');
    setDateFilter('');
    setPhoneSearch('');
    setPage(1);
  };

  const handleConfirmCancel = async () => {
    if (!orderToCancel || cancelling) return;
    setCancelling(true);
    setCancelError(null);

    try {
      const updated = await cancelOrder(orderToCancel.id);
      setOrders((prev) =>
        prev.map((o) => (o.id === updated.id ? updated : o))
      );
      setOrderToCancel(null);
    } catch (err) {
      setCancelError(
        err instanceof Error ? err.message : 'Unable to cancel order.'
      );
    } finally {
      setCancelling(false);
    }
  };

  const hasActiveFilters =
    statusFilter !== 'ALL' || Boolean(dateFilter) || Boolean(phoneSearch.trim());

  return (
    <section aria-label="Staff Orders Lookup" className="space-y-5">
      <div className="bg-surface rounded-xl border border-border shadow-sm p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2">
            <ClipboardList
              className="w-5 h-5 text-gold-500"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-serif-temple text-xl font-bold text-maroon-dark">
                Counter Staff Orders Lookup
              </h2>
              <p className="text-xs text-muted">
                Filter by collection date or status, search by phone, or cancel an order.
              </p>
            </div>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1 self-start sm:self-auto px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-primary-50 text-xs font-medium text-maroon-dark transition-colors"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Clear filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Status filter */}
          <div>
            <label
              htmlFor="orders-status-filter"
              className="block text-xs font-semibold text-maroon-dark mb-1"
            >
              Filter by Status
            </label>
            <select
              id="orders-status-filter"
              value={statusFilter}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text focus:border-maroon focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="PENDING">Pending</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          {/* Date filter */}
          <div>
            <label
              htmlFor="orders-date-filter"
              className="block text-xs font-semibold text-maroon-dark mb-1"
            >
              Filter by Collection Date
            </label>
            <div className="relative">
              <Calendar
                className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="orders-date-filter"
                type="date"
                value={dateFilter}
                onChange={(e) => handleDateChange(e.target.value)}
                className="w-full rounded-lg border border-border bg-background pl-9 pr-3 py-2 text-sm text-text focus:border-maroon focus:outline-none"
              />
            </div>
          </div>

          {/* Phone search */}
          <div>
            <label
              htmlFor="orders-phone-search"
              className="block text-xs font-semibold text-maroon-dark mb-1"
            >
              Search by Phone Number
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="orders-phone-search"
                type="text"
                value={phoneSearch}
                onChange={(e) => handlePhoneChange(e.target.value)}
                placeholder="e.g. 98100"
                className="w-full rounded-lg border border-border bg-background pl-9 pr-3 py-2 text-sm text-text placeholder:text-muted focus:border-maroon focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div role="status" aria-busy="true" className="space-y-3">
          <p className="text-sm font-medium text-saffron-600">
            Loading orders...
          </p>
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-surface rounded-xl border border-border p-4 animate-pulse space-y-2"
            >
              <div className="h-4 w-48 bg-primary-100 rounded" />
              <div className="h-3 w-full bg-primary-50 rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div
          role="alert"
          className="bg-surface rounded-xl border border-red-300 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="w-5 h-5 text-red-600 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h3 className="text-sm font-semibold text-red-900">
                Unable to load orders
              </h3>
              <p className="text-sm text-red-700 mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={fetchOrders}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-maroon hover:bg-maroon-dark text-white text-sm font-medium transition-colors shrink-0"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && orders.length === 0 && (
        <div className="bg-surface rounded-xl border border-border shadow-sm p-8 text-center space-y-3">
          <p className="text-base font-semibold text-maroon-dark">
            No orders found
          </p>
          <p className="text-sm text-muted">
            {hasActiveFilters
              ? 'Try adjusting or clearing your filters.'
              : 'No prasadam orders have been placed yet.'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border bg-background hover:bg-primary-50 text-sm font-medium text-maroon-dark transition-colors"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Orders List */}
      {!loading && !error && orders.length > 0 && (
        <div className="space-y-4">
          <div className="space-y-3">
            {orders.map((order) => (
              <article
                key={order.id}
                className="bg-surface rounded-xl border border-border shadow-sm p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-maroon-dark">
                      {order.id}
                    </span>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        STATUS_BADGE_CLASSES[order.status]
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="text-xs text-muted inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                      {order.collectionDate}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                    <span className="font-semibold text-text">
                      {order.devoteeName}
                    </span>
                    <span className="text-xs text-muted inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      {order.phoneNumber}
                    </span>
                    <span className="text-xs text-saffron-700 font-medium">
                      {order.counterName}
                    </span>
                  </div>

                  <p className="text-xs text-muted">
                    {order.items
                      .map((item) => `${item.itemName} × ${item.quantity}`)
                      .join(', ')}
                  </p>
                </div>

                <div className="flex items-center justify-between md:flex-col md:items-end gap-2 shrink-0 border-t md:border-t-0 border-border pt-3 md:pt-0">
                  <span className="text-base font-bold text-maroon">
                    ₹{order.totalAmount.toLocaleString('en-IN')}
                  </span>

                  {order.status !== 'CANCELLED' && (
                    <button
                      type="button"
                      onClick={() => {
                        setCancelError(null);
                        setOrderToCancel(order);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-300 bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-800 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Cancel Order
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>

          {/* Pagination */}
          <div className="bg-surface rounded-xl border border-border px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-xs text-muted">
              Page <span className="font-semibold text-text">{page}</span> of{' '}
              <span className="font-semibold text-text">{totalPages}</span> (
              {total} total orders)
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                aria-label="Previous page"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-primary-50 disabled:opacity-50 disabled:cursor-not-allowed text-xs font-medium text-maroon-dark transition-colors"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                Previous
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                aria-label="Next page"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-primary-50 disabled:opacity-50 disabled:cursor-not-allowed text-xs font-medium text-maroon-dark transition-colors"
              >
                Next
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {orderToCancel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!cancelling) {
              setOrderToCancel(null);
              setCancelError(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            className="w-full max-w-md bg-surface rounded-2xl border border-border shadow-xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              id="cancel-dialog-title"
              className="font-serif-temple text-lg font-bold text-maroon-dark"
            >
              Confirm Order Cancellation
            </h3>
            <p className="text-sm text-text">
              Are you sure you want to cancel order{' '}
              <span className="font-semibold text-maroon">
                {orderToCancel.id}
              </span>{' '}
              for <span className="font-semibold">{orderToCancel.devoteeName}</span>{' '}
              (₹{orderToCancel.totalAmount.toLocaleString('en-IN')})?
            </p>

            {cancelError && (
              <div
                role="alert"
                className="rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-800"
              >
                {cancelError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={cancelling}
                onClick={() => {
                  setOrderToCancel(null);
                  setCancelError(null);
                }}
                className="px-4 py-2 rounded-lg border border-border bg-background hover:bg-primary-50 disabled:opacity-50 text-sm font-medium text-text transition-colors"
              >
                Keep Order
              </button>
              <button
                type="button"
                disabled={cancelling}
                aria-busy={cancelling}
                onClick={handleConfirmCancel}
                className="px-4 py-2 rounded-lg bg-red-700 hover:bg-red-800 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
              >
                {cancelling ? 'Cancelling...' : 'Confirm Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
