import { useCallback, useEffect, useRef, useState } from 'react';
import { getItems, getTemples } from './api';
import { Navbar } from './components/Navbar';
import { PrasadamList } from './components/PrasadamList';
import { TempleSelector } from './components/TempleSelector';
import { PrasadamItem, Temple } from './types';

export function App() {
  const [temples, setTemples] = useState<Temple[]>([]);
  const [templesLoading, setTemplesLoading] = useState<boolean>(true);
  const [templesError, setTemplesError] = useState<string | null>(null);

  const [selectedTempleId, setSelectedTempleId] = useState<string>('');

  const [items, setItems] = useState<PrasadamItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState<boolean>(false);
  const [itemsError, setItemsError] = useState<string | null>(null);

  const itemsRequestIdRef = useRef(0);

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

  useEffect(() => {
    loadTemples();
  }, [loadTemples]);

  useEffect(() => {
    if (selectedTempleId) {
      loadItems(selectedTempleId);
    }
  }, [selectedTempleId, loadItems]);

  const selectedTemple = temples.find((t) => t.id === selectedTempleId);

  return (
    <div className="min-h-screen bg-background text-text flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 sm:py-8 space-y-6">
        <TempleSelector
          temples={temples}
          selectedTempleId={selectedTempleId}
          onSelectTemple={setSelectedTempleId}
          loading={templesLoading}
          error={templesError}
          onRetry={loadTemples}
        />

        {(selectedTempleId || itemsLoading || itemsError) && (
          <PrasadamList
            key={selectedTempleId}
            items={items}
            templeName={selectedTemple?.name}
            loading={itemsLoading}
            error={itemsError}
            onRetry={() => loadItems(selectedTempleId)}
          />
        )}
      </main>
    </div>
  );
}

export default App;
