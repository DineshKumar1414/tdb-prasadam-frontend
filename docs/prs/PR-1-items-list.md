# PR #1: Feature / P1 – Prasadam Items List

## Problem
Allow devotees to select a temple, browse its prasadam items with prices in rupees, search items by name in real time, clearly distinguish inactive items (preventing ordering), and handle loading, no-match, and network error recovery states.

## Assumptions
- Once `getTemples()` resolves, the app defaults to the first temple so devotees immediately see its prasadam items without an extra selection step.
- Inactive prasadam items remain visible in the temple catalog for transparency, labeled with an `Inactive` badge and a disabled `Not Available` button (`aria-disabled="true"`).
- Search performs case-insensitive substring matching on item `name` after trimming leading/trailing whitespace.
- Clicking **Try Again** on a failed load retries `getTemples()` or `getItems(selectedTempleId)` while preserving the currently selected temple.
- Clicking **Order Prasadam** on an active item is wired to an optional `onAddItem` prop in P1 and will be connected to the cart in P2.

## Decisions & trade-offs
- Used skeleton placeholder cards instead of a full-screen spinner to avoid layout shifts during simulated 200–1000 ms network latency.
- Rendered prices with the Indian Rupee symbol (`₹`) and separated `TempleSelector` and `PrasadamList` into independent components for clean testing and P2/P3 composition.
- Kept data-fetching state in `App.tsx` with `useCallback`/`useEffect` instead of adding a third-party fetching library to keep the base P1 bundle minimal.

## How to test
- **Commands**:
  - `npm test` — runs Vitest + React Testing Library specs (`src/api/__tests__/mockApi.test.ts` and `src/components/__tests__/PrasadamList.test.tsx`).
  - `npm run build` — runs `tsc && vite build` to verify strict TypeScript and production bundling.
- **Steps in UI** (`npm run dev` at `http://localhost:5173`):
  1. Verify temples load in **Select Temple** and Sabarimala prasadam items appear with `₹` prices.
  2. Switch temples (e.g., to Guruvayur) and confirm the prasadam list updates.
  3. Type `ara` in the search bar: verify `Aravana Payasam (Tin)` is shown and non-matching items (e.g., `Unni Appam`) are hidden.
  4. Type a non-matching query (e.g., `xyz`) to verify the no-match message and **Clear search** button.
  5. Verify `Makaravilakku Special Aravana` displays an `Inactive` badge with a disabled `Not Available` button.
  6. Observe or trigger a simulated network failure and click **Try Again** to verify recovery.
