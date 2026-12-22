# PR #4: Feature / P4 – Staff Orders List

## Problem
Counter staff need a dedicated lookup screen to view prasadam orders (collection date, devotee name, items, total in ₹, and status), filter by collection date and status, search by phone number, paginate results, preserve filters/page across refresh, and cancel orders after confirmation.

## Assumptions
- URL query parameters (`?view=orders&status=...&date=...&phone=...&page=...`) are the source of truth for preserving active view, filters, and pagination across page refreshes.
- Changing any filter (`status`, `date`, or `phone`) automatically resets `page` to `1`.
- Cancelling an order updates the order's `status` in-place to `CANCELLED` in UI state immediately without reloading the page.
- `Escape` key or backdrop click dismisses the cancellation confirmation modal (unless a cancellation request is currently in flight).

## Decisions & trade-offs
- Synced filter/page state using `window.history.replaceState` instead of adding `react-router-dom`, keeping dependencies minimal while satisfying deep-linking and refresh persistence.
- Added `ordersRequestIdRef` in `OrdersList` to discard stale `getOrders()` responses if staff change filters or pages rapidly.

## How to test
- **Commands**:
  - `npm test` — runs all tests including `OrdersList.test.tsx`.
  - `npm run build` — runs `tsc && vite build`.
- **Steps in UI** (`npm run dev` at `http://localhost:5173`):
  1. Click **Staff Orders** in the navbar.
  2. Navigate to page 2, then filter by status `Confirmed`: verify only `CONFIRMED` orders appear and page resets to 1.
  3. Navigate to page 2 and refresh the browser (`F5`): verify `Staff Orders`, `Confirmed` filter, and `Page 2` persist.
  4. Click **Cancel Order**, confirm in the dialog, and verify the order badge updates to `CANCELLED` immediately without reloading.
