export function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="bg-temple-maroon text-white shadow-md">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="font-serif-temple text-xl sm:text-2xl font-bold tracking-wide text-temple-gold">
              Travancore Devaswom Board
            </h1>
            <p className="text-xs sm:text-sm text-temple-100">
              Online Prasadam Pre-Order Portal
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Base Project Ready
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Vite + React 18 + TypeScript (strict) + Tailwind CSS + Vitest + typed Mock API
            initialized on <code className="px-1.5 py-0.5 rounded bg-slate-100">main</code>.
          </p>
        </div>
      </main>
    </div>
  );
}

export default App;
