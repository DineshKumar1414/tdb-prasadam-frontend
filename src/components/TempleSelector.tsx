import { MapPin, RefreshCw, AlertCircle } from 'lucide-react';
import { Temple } from '../types';

interface TempleSelectorProps {
  temples: Temple[];
  selectedTempleId: string;
  onSelectTemple: (templeId: string) => void;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function TempleSelector({
  temples,
  selectedTempleId,
  onSelectTemple,
  loading,
  error,
  onRetry,
}: TempleSelectorProps) {
  const selectedTemple = temples.find((t) => t.id === selectedTempleId);

  if (loading) {
    if (!loading && !error && temples.length === 0) {
    return (
      <section
        aria-label="Select Temple"
        className="bg-surface rounded-xl border border-border shadow-sm p-5 text-center"
      >
        <p className="text-sm font-medium text-maroon-dark">
          No temples available at the moment.
        </p>
        <p className="text-xs text-muted mt-1">
          Please check back shortly or refresh to try again.
        </p>
      </section>
    );
  }

  return (
      <section
        aria-label="Select Temple"
        className="bg-surface rounded-xl border border-border shadow-sm p-5"
      >
        <div role="status" className="animate-pulse space-y-3">
          <div className="h-4 w-36 bg-primary-100 rounded" />
          <div className="h-10 w-full bg-primary-50 rounded-lg" />
          <span className="sr-only">Loading temples...</span>
        </div>
      </section>
    );
  }

  if (error) {
    if (!loading && !error && temples.length === 0) {
    return (
      <section
        aria-label="Select Temple"
        className="bg-surface rounded-xl border border-border shadow-sm p-5 text-center"
      >
        <p className="text-sm font-medium text-maroon-dark">
          No temples available at the moment.
        </p>
        <p className="text-xs text-muted mt-1">
          Please check back shortly or refresh to try again.
        </p>
      </section>
    );
  }

  return (
      <section
        aria-label="Select Temple"
        role="alert"
        className="bg-surface rounded-xl border border-red-300 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-semibold text-red-900">
              Unable to load temples
            </h2>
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
      </section>
    );
  }

  if (!loading && !error && temples.length === 0) {
    return (
      <section
        aria-label="Select Temple"
        className="bg-surface rounded-xl border border-border shadow-sm p-5 text-center"
      >
        <p className="text-sm font-medium text-maroon-dark">
          No temples available at the moment.
        </p>
        <p className="text-xs text-muted mt-1">
          Please check back shortly or refresh to try again.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label="Select Temple"
      className="bg-surface rounded-xl border border-border shadow-sm p-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex-1">
          <label
            htmlFor="temple-select"
            className="block text-sm font-semibold text-maroon-dark mb-1.5"
          >
            Select Temple
          </label>
          <select
            id="temple-select"
            value={selectedTempleId}
            onChange={(e) => onSelectTemple(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-text font-medium focus:border-maroon focus:outline-none"
          >
            {temples.map((temple) => (
              <option key={temple.id} value={temple.id}>
                {temple.name}
              </option>
            ))}
          </select>
        </div>

        {selectedTemple && (
          <div className="sm:text-right text-xs text-muted flex sm:flex-col items-center sm:items-end gap-2 sm:gap-1 pt-1 sm:pt-5">
            <span className="inline-flex items-center gap-1 text-saffron-600 font-medium">
              <MapPin className="w-3.5 h-3.5 text-gold-500" aria-hidden="true" />
              {selectedTemple.location}
            </span>
            <span>Presiding Deity: {selectedTemple.deity}</span>
          </div>
        )}
      </div>
    </section>
  );
}
