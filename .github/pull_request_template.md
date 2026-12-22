## Problem
Submit validated prasadam orders through the mock API (`createOrder`), prevent duplicate submissions on double-click/double-tap, preserve cart and form inputs when a network error occurs so devotees can retry, and display a confirmation receipt with order number, collection counter, and total while emptying the cart.

## Assumptions
- Double-submission prevention uses both a synchronous `useRef` lock (`submittingRef`) and React `isSubmitting` state (`disabled` + `aria-busy="true"`) so two clicks within the same render frame still trigger only one `createOrder` call.
- On `createOrder` failure, `submitError` is shown inline in `OrderForm` and automatically cleared if the devotee edits their cart or retries.
- On `createOrder` success, the cart is cleared (including `localStorage`) and the view scrolls smoothly to the top of the `OrderConfirmation` receipt.

## Decisions & trade-offs
- Chose a dedicated `OrderConfirmation` view rather than a dismissible modal so the receipt (`PRS-...`, counter, items, total) is easy to read and screenshot on both desktop and mobile.
- Kept `submittingRef` in `App.tsx` alongside `createOrder` so the idempotency guarantee lives directly with the API call.

## How to test
- **Commands**:
  - `npm test` (`src/components/__tests__/OrderConfirmation.test.tsx`)
  - `npm run build` (`tsc && vite build`)
- **Steps in UI** (`npm run dev` at `http://localhost:5173`):
  1. Add items to cart, fill valid devotee/counter/date details, and double-click **Place Prasadam Order**: verify only one order is placed.
  2. On simulated failure, verify cart and form fields remain unchanged and retrying succeeds.
  3. On confirmation, verify `PRS-...` order number, collection counter, and `₹` total appear, and the cart is empty when clicking **Order More Prasadam**.
