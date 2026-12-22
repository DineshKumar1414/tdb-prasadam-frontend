# PR #2: Feature / P2 – Cart and Order Form

## Problem
Allow devotees to add prasadam items to a persistent cart, adjust quantities or remove items with rupee line totals and overall total, and enter validated collection details (devotee name, phone number, temple collection counter, and non-past collection date).

## Assumptions
- Cart state is persisted in `localStorage` (`tdb_prasadam_cart_v1`) with safe JSON parsing so corrupted storage cannot break the UI.
- Orders belong to a single temple; if a devotee switches temples while the cart holds items from another temple, an inline alert prompts them to clear the cart and disables submission.
- Inactive collection counters are listed in the dropdown with an `— Inactive` label and disabled so devotees cannot select them.
- Indian mobile numbers accept optional `+91`, `91`, or leading `0` prefixes and normalize to 10 digits starting with `6–9`.
- Collection date validation uses local calendar date (`YYYY-MM-DD`) rather than UTC to avoid off-by-one errors in IST.

## Decisions & trade-offs
- Implemented a lightweight `useCart` custom hook instead of Redux/Zustand to keep state local, explicit, and dependency-free.
- Kept form submission in P2 as client-side validation + status preview; P3 will wire `createOrder()` with idempotency and confirmation receipt.

## How to test
- **Commands**:
  - `npm test` — runs Vitest + React Testing Library specs including `CartAndOrderForm.test.tsx`.
  - `npm run build` — runs `tsc && vite build`.
- **Steps in UI** (`npm run dev` at `http://localhost:5173`):
  1. Add 2 `Aravana Payasam (Tin)` (₹100 each) and 1 `Unni Appam (Packet of 7)` (₹50) and verify cart total shows `₹250`.
  2. Refresh the browser and verify the cart items and `₹250` total remain.
  3. Submit with empty name, invalid phone, and a past date; verify inline errors appear next to each invalid field.
  4. Fill valid details, select an active collection counter, and submit.
