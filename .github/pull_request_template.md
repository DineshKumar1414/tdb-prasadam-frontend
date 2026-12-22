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
- Commands:
  - `npm test` (`src/components/__tests__/PrasadamList.test.tsx`, `src/api/__tests__/mockApi.test.ts`)
  - `npm run build` (`tsc && vite build`)
- Steps in the UI (`npm run dev` at `http://localhost:5173`):
  1. Select different temples in **Select Temple** and verify prasadam items update with `₹` prices.
  2. Type `ara` in the search box and confirm `Aravana Payasam (Tin)` appears while non-matching items hide.
  3. Enter a non-matching query and verify the no-match state and **Clear search** action.
  4. Verify inactive items show an `Inactive` badge and a disabled `Not Available` button.
  5. On a simulated network error, verify the error alert and **Try Again** button recover the list.
