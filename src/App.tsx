import { useCallback, useEffect, useRef, useState } from 'react';
import { createOrder, getCounters, getItems, getTemples } from './api';
import { Cart } from './components/Cart';
import { AppView, Navbar } from './components/Navbar';
import { OrderConfirmation } from './components/OrderConfirmation';
import { OrderForm, OrderFormValues } from './components/OrderForm';
import { OrdersList } from './components/OrdersList';
import { PrasadamList } from './components/PrasadamList';
import { TempleSelector } from './components/TempleSelector';
import { useCart } from './hooks/useCart';
import { CollectionCounter, Order, PrasadamItem, Temple } from './types';

function readInitialViewFromUrl(): AppView {
  const params = new URLSearchParams(window.location.search);
  return params.get('view') === 'orders' ? 'orders' : 'book';
}

export function App() {
  const [activeView, setActiveView] = useState<AppView>(readInitialViewFromUrl);

  const [temples, setTemples] = useState<Temple[]>([]);
  const [templesLoading, setTemplesLoading] = useState<boolean>(true);
  const [templesError, setTemplesError] = useState<string | null>(null);

  const [selectedTempleId, setSelectedTempleId] = useState<string>('');

  const [items, setItems] = useState<PrasadamItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState<boolean>(false);
  const [itemsError, setItemsError] = useState<string | null>(null);

  const [counters, setCounters] = useState<CollectionCounter[]>([]);
  const [countersLoading, setCountersLoading] = useState<boolean>(false);
  const [countersError, setCountersError] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const itemsRequestIdRef = useRef(0);
  const countersRequestIdRef = useRef(0);
  const submittingRef = useRef(false);

  const {
    cartItems,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    totalItems,
    totalAmount,
  } = useCart();

  const handleChangeView = (view: AppView) => {
    setActiveView(view);
    const params = new URLSearchParams(window.location.search);
    if (view === 'orders') {
      params.set('view', 'orders');
    } else {
      params.delete('view');
      params.delete('status');
      params.delete('date');
      params.delete('phone');
      params.delete('page');
    }
    const nextSearch = params.toString();
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}`;
    window.history.replaceState(null, '', nextUrl);
  };

  const loadTemples = useCallback(async () => {
    setTemplesLoading(true);
    setTemplesError(null);
    try {
      const data = await getTemples();
      setTemples(data);
      if (data.length > 0) {
        setSelectedTempleId((prev) => prev || data[0].id);
      }
    } catch (err) {
      setTemplesError(
        err instanceof Error ? err.message : 'Failed to load temples.'
      );
    } finally {
      setTemplesLoading(false);
    }
  }, []);

  const loadItems = useCallback(async (templeId: string) => {
    if (!templeId) return;
    const requestId = ++itemsRequestIdRef.current;

    setItems([]);
    setItemsLoading(true);
    setItemsError(null);
    try {
      const data = await getItems(templeId);
      if (requestId !== itemsRequestIdRef.current) return;
      setItems(data);
    } catch (err) {
      if (requestId !== itemsRequestIdRef.current) return;
      setItemsError(
        err instanceof Error ? err.message : 'Failed to load prasadam items.'
      );
    } finally {
      if (requestId === itemsRequestIdRef.current) {
        setItemsLoading(false);
      }
    }
  }, []);

  const loadCounters = useCallback(async (templeId: string) => {
    if (!templeId) return;
    const requestId = ++countersRequestIdRef.current;

    setCounters([]);
    setCountersLoading(true);
    setCountersError(null);
    try {
      const data = await getCounters(templeId);
      if (requestId !== countersRequestIdRef.current) return;
      setCounters(data);
    } catch (err) {
      if (requestId !== countersRequestIdRef.current) return;
      setCountersError(
        err instanceof Error
          ? err.message
          : 'Failed to load collection counters.'
      );
    } finally {
      if (requestId === countersRequestIdRef.current) {
        setCountersLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadTemples();
  }, [loadTemples]);

  useEffect(() => {
    if (selectedTempleId) {
      setSubmitError(null);
      loadItems(selectedTempleId);
      loadCounters(selectedTempleId);
    }
  }, [selectedTempleId, loadItems, loadCounters]);

  const selectedTemple = temples.find((t) => t.id === selectedTempleId);
  const hasTempleMismatch =
    cartItems.length > 0 &&
    Boolean(selectedTempleId) &&
    cartItems.some((ci) => ci.item.templeId !== selectedTempleId);

  const handleOrderSubmit = async (values: OrderFormValues) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const order = await createOrder({
        templeId: selectedTempleId,
        counterId: values.counterId,
        devoteeName: values.devoteeName,
        phoneNumber: values.phoneNumber,
        collectionDate: values.collectionDate,
        items: cartItems.map((ci) => ({
          itemId: ci.item.id,
          quantity: ci.quantity,
        })),
      });

      clearCart();
      setConfirmedOrder(order);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to place your order. Please try again.'
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-text flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-gold-400 focus:text-maroon-dark focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Navbar activeView={activeView} onChangeView={handleChangeView} />

      <main
        id="main-content"
        tabIndex={-1}
        className={`flex-1 max-w-6xl w-full mx-auto px-4 py-6 sm:py-8 space-y-6 focus:outline-none ${
          activeView === 'book' && !confirmedOrder && cartItems.length > 0
            ? 'pb-24 lg:pb-8'
            : ''
        }`}
      >
        {activeView === 'orders' ? (
          <OrdersList />
        ) : confirmedOrder ? (
          <OrderConfirmation
            order={confirmedOrder}
            onBookAnother={() => setConfirmedOrder(null)}
          />
        ) : (
          <>
            <TempleSelector
              temples={temples}
              selectedTempleId={selectedTempleId}
              onSelectTemple={setSelectedTempleId}
              loading={templesLoading}
              error={templesError}
              onRetry={loadTemples}
            />

            {(selectedTempleId || itemsLoading || itemsError) && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <div className="lg:col-span-2">
                  <PrasadamList
                    key={selectedTempleId}
                    items={items}
                    templeName={selectedTemple?.name}
                    loading={itemsLoading}
                    error={itemsError}
                    onRetry={() => loadItems(selectedTempleId)}
                    onAddItem={(item) => {
                      setSubmitError(null);
                      addItem(item);
                    }}
                  />
                </div>

                <aside className="space-y-6">
                  <Cart
                    items={cartItems}
                    totalAmount={totalAmount}
                    selectedTempleId={selectedTempleId}
                    onUpdateQuantity={(id, qty) => {
                      setSubmitError(null);
                      updateQuantity(id, qty);
                    }}
                    onRemoveItem={(id) => {
                      setSubmitError(null);
                      removeItem(id);
                    }}
                    onClearCart={() => {
                      setSubmitError(null);
                      clearCart();
                    }}
                  />

                  <OrderForm
                    counters={counters}
                    countersLoading={countersLoading}
                    countersError={countersError}
                    onRetryCounters={() => loadCounters(selectedTempleId)}
                    hasCartItems={cartItems.length > 0}
                    hasTempleMismatch={hasTempleMismatch}
                    isSubmitting={isSubmitting}
                    submitError={submitError}
                    onSubmitOrder={handleOrderSubmit}
                  />
                </aside>
              </div>
            )}
          </>
        )}
      </main>

      {activeView === 'book' && !confirmedOrder && cartItems.length > 0 && (
        <div
          aria-label="Mobile Cart Summary"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-maroon text-white border-t border-gold-400/40 px-4 py-3 shadow-lg"
        >
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-gold-200 font-medium">
                {totalItems} {totalItems === 1 ? 'item' : 'items'} in cart
              </p>
              <p className="text-base font-bold text-white">
                ₹{totalAmount.toLocaleString('en-IN')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const cartEl = document.getElementById('cart-section');
                cartEl?.scrollIntoView({ behavior: 'smooth' });
                cartEl?.focus({ preventScroll: true });
              }}
              className="px-4 py-2 rounded-lg bg-gold-400 hover:bg-gold-300 text-maroon-dark text-sm font-semibold shrink-0 transition-colors"
            >
              View Cart &amp; Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
