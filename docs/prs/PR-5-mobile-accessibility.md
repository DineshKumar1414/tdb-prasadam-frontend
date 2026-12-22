# PR #5: Feature / P5 – Mobile and Accessibility

## Problem
Ensure the prasadam items list, cart, and order form work smoothly on 360 px wide mobile screens with no horizontal overflow, support a 100% keyboard-only ordering flow, provide proper accessible labels and screen-reader error announcements, and meet WCAG 2.1 AA color contrast.

## Assumptions
- On mobile/tablet viewports (`< lg`), a sticky bottom cart bar (`Mobile Cart Summary`) appears when the cart is non-empty so devotees can see their item count and `₹` total and jump straight to checkout without scrolling past all items.
- Darkened the `muted` color token from `#857A70` to `#635950` in `tailwind.config.js` so secondary text exceeds the 4.5:1 WCAG AA contrast ratio on both Warm Ivory (`#FAF7F0`) and White (`#FFFFFF`) surfaces.
- On form validation failure, focus automatically moves to the first invalid field while an `aria-live="polite"` region announces the error count and each invalid field exposes `aria-invalid="true"` + `aria-describedby` + `role="alert"`.

## Decisions & trade-offs
- Added a **Skip to main content** link (`sr-only focus:not-sr-only`) before the navbar so keyboard users can bypass navigation links in one keystroke.
- Verified keyboard-only end-to-end ordering via an automated test (`AccessibilityAndMobile.test.tsx`) rather than relying only on manual walkthroughs.

## How to test
- **Commands**:
  - `npm test` — runs all tests including `AccessibilityAndMobile.test.tsx`.
  - `npm run build` — runs `tsc && vite build`.
- **Keyboard walkthrough (no mouse)**:
  1. Press `Tab` to reveal **Skip to main content** and press `Enter`.
  2. `Tab` to an active prasadam item's **Order Prasadam** button and press `Enter`.
  3. `Tab` through **Devotee Name**, **Phone Number**, **Collection Counter**, **Collection Date**, and **Place Prasadam Order**, then press `Enter` to confirm.
- **360 px mobile check**:
  1. Open Chrome DevTools responsive mode at `360px` width.
  2. Verify zero horizontal scrolling and confirm the sticky bottom bar shows item count, `₹` total, and **View Cart & Checkout**.
