# ShopLedger

## Stack

Node.js with Express and body-parser; static HTML, CSS, and browser JavaScript; JSON-file persistence in `data/db.json`.

## Module map

- `routes/customers.js`: customer list and Khata settlement HTTP endpoints.
- `routes/orders.js`: order listing, creation, stock checks, Khata charging, and cancellation endpoints.
- `routes/products.js`: product catalogue and active coupon endpoints.
- `routes/reports.js`: dashboard, GST reconciliation, pricing preview, and admin export endpoints.
- `lib/coupons.js`: coupon normalization, validation, calculation, and listing.
- `lib/dates.js`: date formatting, normalization, and fiscal-year helpers.
- `lib/inventory.js`: product lookup, sellable-stock checks, stock reserve/release, and inventory summary.
- `lib/invoice.js`: invoice figure calculation and printable HTML rendering.
- `lib/ledger.js`: customer lookup, Khata charge/reversal, balances, and settlements.
- `lib/orders.js`: order creation, retrieval, cancellation, and filtered listing.
- `lib/pricing.js`: subtotal, coupon discount, per-line GST, and checkout total calculation.
- `lib/reports.js`: dashboard aggregation and ledger-versus-invoice reconciliation.
- `lib/store.js`: synchronous JSON datastore reads, writes, structure defaults, and audit entries.
- `lib/tax.js`: GST-rate lookup and CGST/SGST splitting.

## Commands

```sh
node server.js
node --test
```

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

Invoice total and GST breakdown do not match what the customer was billed. Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
