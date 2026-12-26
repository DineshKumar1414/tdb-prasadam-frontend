# Travancore Devaswom Board – Prasadam Pre-Order Frontend (`tdb-prasadam-frontend`)

A modern, accessible, and responsive **Prasadam** (blessed temple food offering) pre-order web application built for the Temple Board using **React 18+**, **TypeScript (strict mode)**, **Vite**, **Tailwind CSS**, and **Vitest / React Testing Library**.

---

## Project Overview

Prasadam is blessed food—such as *Aravana*, *Appam*, or *Payasam*—that a temple prepares in fixed quantities each day. Devotees pay for it in advance and collect it at a chosen temple counter on a selected date.

This repository is structured for the 5-PR feature workflow (`P1` to `P5`):
- `main`: Base Vite + React 18 + TypeScript (strict) + Tailwind CSS + Vitest setup and typed in-memory Mock API (`src/api/`).
- Feature branches (`feature/p1-*` through `feature/p5-*`): One branch, one PR, one review, and one merge per problem.

---

## Technology Stack

- **Framework**: React 18+ with TypeScript in strict mode
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with custom temple color palette (Saffron, Maroon, Gold, Warm Slate)
- **Icons**: Lucide React
- **Testing**: Vitest, React Testing Library, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`
- **Mock Network API**: Typed in-memory network simulator (`src/api/`) with 200–1000 ms latency, configurable failure rate (default 10%), 3 temples, 8–10 prasadam items per temple, 2–3 collection counters per temple, and ~50 seeded orders.

---

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

### 3. Run Tests
```bash
npm test
```

### 4. Build Production Bundle
```bash
npm run build
```

---

## Mock API (`src/api/`)

| Function | Purpose |
|---|---|
| `getTemples()` | List temples |
| `getItems(templeId)` | List a temple's prasadam items |
| `getCounters(templeId)` | List a temple's collection counters |
| `createOrder(request)` | Place an order with one or more prasadam items |
| `getOrders(query)` | List orders with filters and pagination |
| `cancelOrder(orderId)` | Cancel an existing order |

---

## Sample Data

The three temples are real (Sabarimala, Guruvayur, and Chottanikkara). Offerings, prices, collection counters, and seeded orders are illustrative and are not verified official information.

Rules enforced by the storefront and mock API:
- One temple per order; switching temples with items in the cart prompts to clear the cart first.
- Collection date must be today or later, and inactive items or inactive counters cannot be ordered or selected.
- Only confirmed orders can be cancelled from the Staff Orders view.

---

## Development

Each feature was developed on a dedicated branch (`feature/p1-*` through `feature/p5-*`) with documentation in [docs/prs/](https://github.com/DineshKumar1414/tdb-prasadam-frontend/tree/main/docs/prs).

The work was delivered in five pull requests:
- [Prasadam Items List](https://github.com/DineshKumar1414/tdb-prasadam-frontend/pull/1)
- [Cart and Order Form](https://github.com/DineshKumar1414/tdb-prasadam-frontend/pull/2)
- [Order Confirmation](https://github.com/DineshKumar1414/tdb-prasadam-frontend/pull/3)
- [Staff Orders List](https://github.com/DineshKumar1414/tdb-prasadam-frontend/pull/4)
- [Mobile and Accessibility](https://github.com/DineshKumar1414/tdb-prasadam-frontend/pull/5)
