import { ClipboardList, Flame, ShoppingBag } from 'lucide-react';

export type AppView = 'book' | 'orders';

interface NavbarProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
}

export function Navbar({ activeView, onChangeView }: NavbarProps) {
  return (
    <header className="bg-maroon text-white shadow-md border-b border-gold-500/30">
      <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-maroon-dark/80 border border-gold-400/40 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5 text-gold-400" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="font-serif-temple text-lg sm:text-2xl font-bold tracking-wide text-gold-400 truncate">
              Travancore Devaswom Board
            </h1>
            <p className="text-xs sm:text-sm text-primary-100 truncate">
              Online Prasadam Pre-Order Portal
            </p>
          </div>
        </div>

        <nav aria-label="Primary Navigation" className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeView('book')}
            aria-current={activeView === 'book' ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
              activeView === 'book'
                ? 'bg-gold-400 text-maroon-dark font-semibold shadow-sm'
                : 'bg-maroon-dark/50 text-primary-100 hover:bg-maroon-dark border border-gold-400/30'
            }`}
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            Devotee Booking
          </button>

          <button
            type="button"
            onClick={() => onChangeView('orders')}
            aria-current={activeView === 'orders' ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
              activeView === 'orders'
                ? 'bg-gold-400 text-maroon-dark font-semibold shadow-sm'
                : 'bg-maroon-dark/50 text-primary-100 hover:bg-maroon-dark border border-gold-400/30'
            }`}
          >
            <ClipboardList className="w-4 h-4" aria-hidden="true" />
            Staff Orders
          </button>
        </nav>
      </div>
    </header>
  );
}
