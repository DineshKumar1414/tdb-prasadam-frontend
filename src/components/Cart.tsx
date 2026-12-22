import { Minus, Plus, ShoppingCart, Trash2, AlertTriangle } from 'lucide-react';
import { CartItem } from '../types';

interface CartProps {
  items: CartItem[];
  totalAmount: number;
  selectedTempleId: string;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearCart: () => void;
}

export function Cart({
  items,
  totalAmount,
  selectedTempleId,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartProps) {
  const hasTempleMismatch =
    items.length > 0 &&
    Boolean(selectedTempleId) &&
    items.some((ci) => ci.item.templeId !== selectedTempleId);

  return (
    <section
      id="cart-section"
      tabIndex={-1}
      aria-label="Prasadam Cart"
      className="bg-surface rounded-xl border border-border shadow-sm p-5 space-y-4 scroll-mt-4"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-gold-500" aria-hidden="true" />
          <h2 className="font-serif-temple text-lg font-bold text-maroon-dark">
            Your Prasadam Cart
          </h2>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearCart}
            className="text-xs font-medium text-muted hover:text-maroon underline underline-offset-2"
          >
            Clear cart
          </button>
        )}
      </div>

      {hasTempleMismatch && (
        <div
          role="alert"
          className="rounded-lg border border-saffron-300 bg-saffron-50 p-3 flex items-start justify-between gap-3 text-xs text-saffron-900"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle
              className="w-4 h-4 text-saffron-600 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>
              Your cart contains items from a different temple. Clear the cart to
              place an order for the currently selected temple.
            </span>
          </div>
          <button
            type="button"
            onClick={onClearCart}
            className="shrink-0 font-semibold text-maroon hover:underline"
          >
            Clear
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <div className="py-6 text-center space-y-1">
          <p className="text-sm font-medium text-maroon-dark">
            Your cart is empty
          </p>
          <p className="text-xs text-muted">
            Add prasadam items from the list to begin pre-ordering.
          </p>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-border" aria-label="Cart items">
            {items.map(({ item, quantity }) => {
              const lineTotal = item.price * quantity;
              return (
                <li
                  key={item.id}
                  className="py-3 first:pt-0 last:pb-0 flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-maroon-dark truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-muted">
                        ₹{item.price.toLocaleString('en-IN')} each
                      </p>
                    </div>
                    <span className="text-sm font-bold text-maroon shrink-0">
                      ₹{lineTotal.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-lg border border-border bg-background">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, quantity - 1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="p-1.5 text-maroon hover:bg-primary-100 rounded-l-lg transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span
                        aria-label={`Quantity of ${item.name}`}
                        className="px-3 text-xs font-semibold text-text min-w-[2rem] text-center"
                      >
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, quantity + 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="p-1.5 text-maroon hover:bg-primary-100 rounded-r-lg transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:text-red-900 px-2 py-1 rounded hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="border-t border-border pt-3 flex items-center justify-between">
            <span className="text-sm font-semibold text-text">Total</span>
            <span
              data-testid="cart-total"
              className="text-lg font-bold text-maroon-dark"
            >
              ₹{totalAmount.toLocaleString('en-IN')}
            </span>
          </div>
        </>
      )}
    </section>
  );
}
