import { Flame } from 'lucide-react';

export function Navbar() {
  return (
    <header className="bg-maroon text-white shadow-md border-b border-gold-500/30">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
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
        <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-saffron-500/20 text-gold-200 border border-gold-400/40 shrink-0">
          Prasadam Counter Booking
        </span>
      </div>
    </header>
  );
}
