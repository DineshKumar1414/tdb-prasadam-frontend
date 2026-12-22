import { useMemo, useState } from 'react';
import {
  Search,
  X,
  AlertCircle,
  RefreshCw,
  ShoppingBag,
  Ban,
  PackageSearch,
} from 'lucide-react';
import { PrasadamItem } from '../types';

interface PrasadamListProps {
  items: PrasadamItem[];
  templeName?: string;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onAddItem?: (item: PrasadamItem) => void;
}

export function PrasadamList({
  items,
  templeName,
  loading,
  error,
  onRetry,
  onAddItem,
}: PrasadamListProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const filteredItems = useMemo(() => {
    if (!trimmedQuery) {
      return items;
    }
    return items.filter((item) =>
      item.name.toLowerCase().includes(trimmedQuery)
    );
  }, [items, trimmedQuery]);

  return (
    <section aria-label="Prasadam Items" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-serif-temple text-xl font-bold text-maroon-dark">
            Prasadam Offerings
          </h2>
          {templeName && (
            <p className="text-sm text-muted">
              Available blessed food items at {templeName}
            </p>
          )}
        </div>

        <div className="relative w-full sm:w-72">
          <label htmlFor="prasadam-search" className="sr-only">
            Search prasadam items by name
          </label>
          <Search
            className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="prasadam-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search prasadam (e.g. Aravana)..."
            className="w-full rounded-lg border border-border bg-surface pl-9 pr-9 py-2 text-sm text-text placeholder:text-muted focus:border-maroon focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search input"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-maroon p-0.5 rounded"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {loading && (
        <div role="status" aria-busy="true" className="space-y-3">
          <p className="text-sm font-medium text-saffron-600">
            Loading prasadam items...
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="bg-surface rounded-xl border border-border p-5 animate-pulse space-y-3"
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="h-5 w-44 bg-primary-100 rounded" />
                  <div className="h-5 w-14 bg-gold-100 rounded" />
                </div>
                <div className="h-4 w-full bg-primary-50 rounded" />
                <div className="h-9 w-32 bg-primary-100 rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      )}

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
                Failed to load prasadam items
              </h3>
              <p className="text-sm text-red-700 mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-maroon hover:bg-maroon-dark text-white text-sm font-medium transition-colors shrink-0"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && trimmedQuery && (
        <p aria-live="polite" className="text-xs text-muted">
          Showing {filteredItems.length} of {items.length} prasadam items
        </p>
      )}

      {!loading && !error && filteredItems.length === 0 && (
        <div className="bg-surface rounded-xl border border-border shadow-sm p-8 text-center space-y-3">
          <PackageSearch
            className="w-10 h-10 text-gold-500 mx-auto"
            aria-hidden="true"
          />
          <div>
            <h3 className="text-base font-semibold text-maroon-dark">
              {trimmedQuery
                ? `No prasadam items match "${searchQuery.trim()}"`
                : 'No prasadam items available'}
            </h3>
            <p className="text-sm text-muted mt-1">
              {trimmedQuery
                ? 'Try a different keyword such as Aravana, Appam, or Payasam.'
                : 'Please check back later or select another temple.'}
            </p>
          </div>
          {trimmedQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border bg-background hover:bg-primary-50 text-sm font-medium text-maroon-dark transition-colors"
            >
              Clear search
            </button>
          )}
        </div>
      )}

      {!loading && !error && filteredItems.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className={`bg-surface rounded-xl border p-5 shadow-sm flex flex-col justify-between gap-4 transition-colors ${
                item.active
                  ? 'border-border hover:border-gold-400'
                  : 'border-border/70 bg-primary-50/40 opacity-80'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-maroon-dark leading-snug">
                      {item.name}
                    </h3>
                    {!item.active && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-muted border border-border">
                        <Ban className="w-3 h-3" aria-hidden="true" />
                        Inactive
                      </span>
                    )}
                  </div>
                  <span className="text-base font-bold text-maroon shrink-0 bg-gold-50 border border-gold-300 px-2.5 py-0.5 rounded-md">
                    ₹{item.price.toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="text-sm text-text/85 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="pt-1 flex items-center justify-end">
                {item.active ? (
                  <button
                    type="button"
                    onClick={() => onAddItem?.(item)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-maroon hover:bg-maroon-dark text-white text-sm font-medium transition-colors"
                  >
                    <ShoppingBag className="w-4 h-4 text-gold-300" aria-hidden="true" />
                    Order Prasadam
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary-100 text-muted text-sm font-medium cursor-not-allowed"
                  >
                    Not Available
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
