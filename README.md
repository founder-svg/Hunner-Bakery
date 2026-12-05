# Hunner Bakery Billing

A desktop-first billing and invoice-management demo for Hunner Bakery. The current build is frontend-only: sample products and customers are bundled in the UI, and invoices created during the demo are saved in the browser's local storage.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with `npm run build`.

## Demo features

- Bakery sales dashboard with sales, orders, recent invoices, and best sellers.
- Point-of-sale screen with searchable products, categories, a live cart, GST calculation, payment method selection, and a completed-sale invoice preview.
- Invoice list with status filters, search, CSV export, and a print-ready receipt.
- Product and customer views, reports, and a business-profile settings screen.

The demo data is not connected to a server. It is not a production billing, tax-compliance, or data-backup system.

## Database foundation

`database/schema.sql` defines the initial PostgreSQL structure for businesses, users, customers, products, invoices, invoice line items, payments, and stock movements. It is a backend starting point only; this project does not currently include an API, authentication, or a live database connection.
