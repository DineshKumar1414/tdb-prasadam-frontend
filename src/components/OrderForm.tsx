import { FormEvent, useEffect, useState } from 'react';
import { AlertCircle, Calendar, MapPin, Phone, RefreshCw, User } from 'lucide-react';
import { CollectionCounter } from '../types';

export interface OrderFormValues {
  devoteeName: string;
  phoneNumber: string;
  counterId: string;
  collectionDate: string;
}

interface OrderFormErrors {
  devoteeName?: string;
  phoneNumber?: string;
  counterId?: string;
  collectionDate?: string;
}

interface OrderFormProps {
  counters: CollectionCounter[];
  countersLoading: boolean;
  countersError: string | null;
  onRetryCounters: () => void;
  hasCartItems: boolean;
  hasTempleMismatch: boolean;
  isSubmitting: boolean;
  submitError: string | null;
  onSubmitOrder: (values: OrderFormValues) => void | Promise<void>;
}

function getTodayLocalDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function sanitizeIndianPhone(raw: string): string {
  const digits = raw.replace(/[\s\-()]/g, '');
  if (digits.startsWith('+91')) return digits.slice(3);
  if (digits.startsWith('91') && digits.length === 12) return digits.slice(2);
  if (digits.startsWith('0') && digits.length === 11) return digits.slice(1);
  return digits;
}

export function OrderForm({
  counters,
  countersLoading,
  countersError,
  onRetryCounters,
  hasCartItems,
  hasTempleMismatch,
  isSubmitting,
  submitError,
  onSubmitOrder,
}: OrderFormProps) {
  const today = getTodayLocalDate();

  const [devoteeName, setDevoteeName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [counterId, setCounterId] = useState('');
  const [collectionDate, setCollectionDate] = useState(today);
  const [errors, setErrors] = useState<OrderFormErrors>({});

  // Default to first active counter when temple counters load or change
  useEffect(() => {
    const activeCounters = counters.filter((c) => c.active);
    if (activeCounters.length === 0) {
      setCounterId('');
      return;
    }
    setCounterId((prev) =>
      activeCounters.some((c) => c.id === prev) ? prev : activeCounters[0].id
    );
    setErrors((prev) => ({ ...prev, counterId: undefined }));
  }, [counters]);

  const validate = (): OrderFormErrors => {
    const nextErrors: OrderFormErrors = {};

    const trimmedName = devoteeName.trim();
    if (!trimmedName) {
      nextErrors.devoteeName = 'Devotee name is required.';
    } else if (trimmedName.length < 2) {
      nextErrors.devoteeName = 'Devotee name must be at least 2 characters.';
    }

    const cleanedPhone = sanitizeIndianPhone(phoneNumber);
    if (!phoneNumber.trim()) {
      nextErrors.phoneNumber = 'Phone number is required.';
    } else if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      nextErrors.phoneNumber =
        'Enter a valid 10-digit Indian mobile number.';
    }

    const selectedCounter = counters.find((c) => c.id === counterId);
    if (!counterId || !selectedCounter) {
      nextErrors.counterId = 'Please select a collection counter.';
    } else if (!selectedCounter.active) {
      nextErrors.counterId = 'Selected collection counter is inactive.';
    }

    if (!collectionDate) {
      nextErrors.collectionDate = 'Collection date is required.';
    } else if (collectionDate < getTodayLocalDate()) {
      nextErrors.collectionDate = 'Collection date cannot be in the past.';
    }

    return nextErrors;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstInvalidId = validationErrors.devoteeName
        ? 'devotee-name'
        : validationErrors.phoneNumber
          ? 'phone-number'
          : validationErrors.counterId
            ? 'collection-counter'
            : 'collection-date';
      document.getElementById(firstInvalidId)?.focus();
      return;
    }

    onSubmitOrder({
      devoteeName: devoteeName.trim(),
      phoneNumber: sanitizeIndianPhone(phoneNumber),
      counterId,
      collectionDate,
    });
  };

  return (
    <section
      aria-label="Collection Details Form"
      className="bg-surface rounded-xl border border-border shadow-sm p-5 space-y-4"
    >
      <div className="border-b border-border pb-3">
        <h2 className="font-serif-temple text-lg font-bold text-maroon-dark">
          Collection Details
        </h2>
        <p className="text-xs text-muted mt-0.5">
          Enter devotee details and choose a temple counter for pickup.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="sr-only" aria-live="polite">
          {Object.keys(errors).filter((k) => Boolean(errors[k as keyof OrderFormErrors])).length > 0
            ? `Form has ${Object.keys(errors).filter((k) => Boolean(errors[k as keyof OrderFormErrors])).length} validation errors.`
            : ''}
        </div>
        {/* Devotee Name */}
        <div>
          <label
            htmlFor="devotee-name"
            className="block text-sm font-medium text-maroon-dark mb-1"
          >
            Devotee Name
          </label>
          <div className="relative">
            <User
              className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="devotee-name"
              type="text"
              value={devoteeName}
              onChange={(e) => {
                setDevoteeName(e.target.value);
                if (errors.devoteeName) {
                  setErrors((prev) => ({ ...prev, devoteeName: undefined }));
                }
              }}
              placeholder="e.g. Karthik Nair"
              aria-invalid={Boolean(errors.devoteeName)}
              aria-describedby={errors.devoteeName ? 'devotee-name-error' : undefined}
              className={`w-full rounded-lg border bg-background pl-9 pr-3 py-2 text-sm text-text placeholder:text-muted focus:outline-none ${
                errors.devoteeName
                  ? 'border-red-500 focus:border-red-600'
                  : 'border-border focus:border-maroon'
              }`}
            />
          </div>
          {errors.devoteeName && (
            <p
              id="devotee-name-error"
              role="alert"
              className="mt-1 text-xs text-red-700 font-medium"
            >
              {errors.devoteeName}
            </p>
          )}
        </div>

        {/* Phone Number */}
        <div>
          <label
            htmlFor="phone-number"
            className="block text-sm font-medium text-maroon-dark mb-1"
          >
            Phone Number
          </label>
          <div className="relative">
            <Phone
              className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="phone-number"
              type="tel"
              value={phoneNumber}
              onChange={(e) => {
                setPhoneNumber(e.target.value);
                if (errors.phoneNumber) {
                  setErrors((prev) => ({ ...prev, phoneNumber: undefined }));
                }
              }}
              placeholder="e.g. 9876543210"
              aria-invalid={Boolean(errors.phoneNumber)}
              aria-describedby={errors.phoneNumber ? 'phone-number-error' : undefined}
              className={`w-full rounded-lg border bg-background pl-9 pr-3 py-2 text-sm text-text placeholder:text-muted focus:outline-none ${
                errors.phoneNumber
                  ? 'border-red-500 focus:border-red-600'
                  : 'border-border focus:border-maroon'
              }`}
            />
          </div>
          {errors.phoneNumber && (
            <p
              id="phone-number-error"
              role="alert"
              className="mt-1 text-xs text-red-700 font-medium"
            >
              {errors.phoneNumber}
            </p>
          )}
        </div>

        {/* Collection Counter */}
        <div>
          <label
            htmlFor="collection-counter"
            className="block text-sm font-medium text-maroon-dark mb-1"
          >
            Collection Counter
          </label>

          {countersLoading ? (
            <div
              role="status"
              className="h-9 w-full rounded-lg bg-primary-50 animate-pulse border border-border"
            >
              <span className="sr-only">Loading collection counters...</span>
            </div>
          ) : countersError ? (
            <div
              role="alert"
              className="rounded-lg border border-red-300 bg-red-50 p-2.5 flex items-center justify-between gap-2 text-xs text-red-800"
            >
              <span className="inline-flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                {countersError}
              </span>
              <button
                type="button"
                onClick={onRetryCounters}
                className="inline-flex items-center gap-1 font-semibold text-maroon hover:underline shrink-0"
              >
                <RefreshCw className="w-3 h-3" aria-hidden="true" />
                Retry
              </button>
            </div>
          ) : (
            <div className="relative">
              <MapPin
                className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <select
                id="collection-counter"
                value={counterId}
                onChange={(e) => {
                  setCounterId(e.target.value);
                  if (errors.counterId) {
                    setErrors((prev) => ({ ...prev, counterId: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.counterId)}
                aria-describedby={
                  errors.counterId ? 'collection-counter-error' : undefined
                }
                className={`w-full rounded-lg border bg-background pl-9 pr-3 py-2 text-sm text-text focus:outline-none ${
                  errors.counterId
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-border focus:border-maroon'
                }`}
              >
                {counters.length === 0 && (
                  <option value="">No counters available</option>
                )}
                {counters.map((counter) => (
                  <option
                    key={counter.id}
                    value={counter.id}
                    disabled={!counter.active}
                  >
                    {counter.name} ({counter.timings})
                    {!counter.active ? ' — Inactive' : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {errors.counterId && (
            <p
              id="collection-counter-error"
              role="alert"
              className="mt-1 text-xs text-red-700 font-medium"
            >
              {errors.counterId}
            </p>
          )}
        </div>

        {/* Collection Date */}
        <div>
          <label
            htmlFor="collection-date"
            className="block text-sm font-medium text-maroon-dark mb-1"
          >
            Collection Date
          </label>
          <div className="relative">
            <Calendar
              className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="collection-date"
              type="date"
              min={today}
              value={collectionDate}
              onChange={(e) => {
                setCollectionDate(e.target.value);
                if (errors.collectionDate) {
                  setErrors((prev) => ({ ...prev, collectionDate: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.collectionDate)}
              aria-describedby={
                errors.collectionDate ? 'collection-date-error' : undefined
              }
              className={`w-full rounded-lg border bg-background pl-9 pr-3 py-2 text-sm text-text focus:outline-none ${
                errors.collectionDate
                  ? 'border-red-500 focus:border-red-600'
                  : 'border-border focus:border-maroon'
              }`}
            />
          </div>
          {errors.collectionDate && (
            <p
              id="collection-date-error"
              role="alert"
              className="mt-1 text-xs text-red-700 font-medium"
            >
              {errors.collectionDate}
            </p>
          )}
        </div>

        {submitError && (
          <div
            role="alert"
            className="rounded-lg border border-red-300 bg-red-50 p-3 flex items-start gap-2 text-xs text-red-800"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">Order submission failed</p>
              <p className="mt-0.5">{submitError}</p>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={!hasCartItems || hasTempleMismatch || isSubmitting}
          aria-disabled={!hasCartItems || hasTempleMismatch || isSubmitting}
          aria-busy={isSubmitting}
          className="w-full py-2.5 px-4 rounded-lg bg-maroon hover:bg-maroon-dark disabled:bg-primary-200 disabled:text-muted disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
        >
          {isSubmitting ? 'Placing Order...' : 'Place Prasadam Order'}
        </button>
      </form>
    </section>
  );
}
