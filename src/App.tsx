import { useCallback, useEffect, useRef, useState } from 'react';
import { getCounters, getItems, getTemples } from './api';
import { Cart } from './components/Cart';
import { Navbar } from './components/Navbar';
import { OrderForm, OrderFormValues } from './components/OrderForm';
import { PrasadamList } from './components/PrasadamList';
import { TempleSelector } from './components/TempleSelector';
import { useCart } from './hooks/useCart';
import { CollectionCounter, PrasadamItem, Temple } from './types';

export function App() {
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

  const [draftNotice, setDraftNotice] = useState<string | null>(null);

  const itemsRequestIdRef = useRef(0);
  const countersRequestIdRef = useRef(0);

  const {
    cartItems,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    totalAmount,
  } = useCart();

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
      setDraftNotice(null);
      loadItems(selectedTempleId);
      loadCounters(selectedTempleId);
    }
  }, [selectedTempleId, loadItems, loadCounters]);

  const selectedTemple = temples.find((t) => t.id === selectedTempleId);
  const hasTempleMismatch =
    cartItems.length > 0 &&
    Boolean(selectedTempleId) &&
    cartItems.some((ci) => ci.item.templeId !== selectedTempleId);

  const handleOrderSubmit = (values: OrderFormValues) => {
    setDraftNotice(
      `Order details validated for ${values.devoteeName} (₹${totalAmount.toLocaleString('en-IN')} on ${values.collectionDate}).`
    );
  };

  return (
    <div className="min-h-screen bg-background text-text flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 sm:py-8 space-y-6">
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
                  setDraftNotice(null);
                  addItem(item);
                }}
              />
            </div>

            <aside className="space-y-6">
              <Cart
                items={cartItems}
                totalAmount={totalAmount}
                selectedTempleId={selectedTempleId}
                onUpdateQuantity={updateQuantity}
                onRemoveItem={removeItem}
                onClearCart={clearCart}
              />

              <OrderForm
                counters={counters}
                countersLoading={countersLoading}
                countersError={countersError}
                onRetryCounters={() => loadCounters(selectedTempleId)}
                hasCartItems={cartItems.length > 0}
                hasTempleMismatch={hasTempleMismatch}
                onSubmitOrder={handleOrderSubmit}
              />

              {draftNotice && (
                <div
                  role="status"
                  className="rounded-xl border border-gold-400 bg-gold-50 p-4 text-xs font-medium text-maroon-dark"
                >
                  {draftNotice}
                </div>
              )}
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
