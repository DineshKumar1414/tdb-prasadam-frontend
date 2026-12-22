import { useEffect } from 'react';
import {
  CheckCircle2,
  Calendar,
  MapPin,
  Phone,
  User,
  Receipt,
  ArrowLeft,
} from 'lucide-react';
import { Order } from '../types';

interface OrderConfirmationProps {
  order: Order;
  onBookAnother: () => void;
}

export function OrderConfirmation({
  order,
  onBookAnother,
}: OrderConfirmationProps) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [order.id]);

  return (
    <section
      aria-label="Order Confirmation"
      className="max-w-2xl mx-auto bg-surface rounded-2xl border border-gold-400/60 shadow-md overflow-hidden"
    >
      <div className="bg-maroon text-white px-6 py-5 flex items-center justify-between gap-4 border-b border-gold-500/40">
        <div className="flex items-center gap-3">
          <CheckCircle2
            className="w-8 h-8 text-gold-400 shrink-0"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs uppercase tracking-wider text-gold-200 font-semibold">
              Prasadam Pre-Order Confirmed
            </p>
            <h2 className="font-serif-temple text-xl font-bold text-white">
              {order.id}
            </h2>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gold-400/20 text-gold-200 border border-gold-400/40">
          {order.status}
        </span>
      </div>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-background rounded-xl border border-border p-4">
          <div className="flex items-start gap-2.5">
            <MapPin
              className="w-4 h-4 text-saffron-600 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs text-muted">Temple &amp; Collection Counter</p>
              <p className="font-semibold text-maroon-dark">{order.templeName}</p>
              <p className="text-xs font-medium text-saffron-700 mt-0.5">
                {order.counterName}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Calendar
              className="w-4 h-4 text-saffron-600 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs text-muted">Collection Date</p>
              <p className="font-semibold text-maroon-dark">
                {order.collectionDate}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <User
              className="w-4 h-4 text-saffron-600 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs text-muted">Devotee</p>
              <p className="font-semibold text-maroon-dark">
                {order.devoteeName}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Phone
              className="w-4 h-4 text-saffron-600 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs text-muted">Phone Number</p>
              <p className="font-semibold text-maroon-dark">
                {order.phoneNumber}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-maroon-dark">
            <Receipt className="w-4 h-4 text-gold-500" aria-hidden="true" />
            <h3>Prasadam Items</h3>
          </div>
          <ul className="divide-y divide-border border border-border rounded-xl bg-surface">
            {order.items.map((item) => (
              <li
                key={item.itemId}
                className="px-4 py-3 flex items-center justify-between gap-4 text-sm"
              >
                <div>
                  <p className="font-medium text-maroon-dark">{item.itemName}</p>
                  <p className="text-xs text-muted">
                    ₹{item.price.toLocaleString('en-IN')} × {item.quantity}
                  </p>
                </div>
                <span className="font-semibold text-maroon">
                  ₹{item.subtotal.toLocaleString('en-IN')}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-gold-50 border border-gold-300">
            <span className="text-sm font-semibold text-maroon-dark">
              Total Paid
            </span>
            <span
              data-testid="confirmation-total"
              className="text-lg font-bold text-maroon"
            >
              ₹{order.totalAmount.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onBookAnother}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-maroon hover:bg-maroon-dark text-white text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Order More Prasadam
          </button>
        </div>
      </div>
    </section>
  );
}
