# Hunner Bakery — Billing & Invoice Workspace

A warm, desktop-first billing and invoice-management frontend for a neighbourhood bakery. It is a fully interactive demo: ring up sales, manage the menu and stock, keep customer profiles, track invoices, read live reports and customise the business settings.

**Live demo:** [founder-svg.github.io/Hunner-Bakery](https://founder-svg.github.io/Hunner-Bakery/) · **Built by:** [WixFox Digital Solutions](https://www.wixfox.com/?utm_source=github&utm_medium=readme&utm_campaign=hunner_bakery)

> **Frontend demo only.** Everything is stored in the browser's `localStorage`; there is no server, authentication or live database yet. The PostgreSQL schema in [`database/schema.sql`](database/schema.sql) is the starting point for the backend.

![Dashboard overview](docs/preview-dashboard.png)

## Highlights

- **Dashboard** — today's sales, orders, average order, pending payments, a 7/14/28-day sales chart, bestsellers, recent invoices and low-stock alerts.
- **Point of sale** — searchable menu, category tabs, stock-aware cart, quantity controls, percentage or flat discounts, GST, payment method selection and a print-ready receipt.
- **Invoices** — status and period filters, instant search, pagination, CSV export, invoice preview, duplicate-to-sale and mark-as-paid.
- **Products** — inventory cards, add/edit/delete, restock with notes, cost and stock-value stats, low-stock thresholds.
- **Customers** — lifetime spend, order counts, pending balances, search/sort, CSV export and rich customer profiles with order history.
- **Reports** — sales, product, customer and payment tabs with live calculations and per-tab CSV export.
- **Settings** — business profile, invoice numbering, GST and payment methods, team roles, notification toggles and demo reset.
- **Workspace polish** — global search (`Ctrl/Cmd + K`), notifications panel, toasts, confirm dialogs, keyboard shortcuts, responsive layout and print styles.
- **Built-in lead capture** — every completed sale ends with a WixFox “want a billing system like this?” block on the receipt, backed by a tracked WhatsApp demo CTA, website and phone number.

![Point of sale](docs/preview-sale.png)

![Invoices](docs/preview-invoices.png)

## Built by WixFox Digital Solutions

This workspace is designed and developed by [WixFox Digital Solutions](https://www.wixfox.com/?utm_source=github&utm_medium=readme&utm_campaign=hunner_bakery) — a results-driven web, AI and custom-software studio.

Every printed receipt includes a conversion-focused partner block with a **Book a free demo** WhatsApp CTA, so each bill doubles as a lead-generation touchpoint for the business software.

![Receipt with WixFox branding](docs/preview-receipt.png)

Want a billing app, ERP, customer portal or WhatsApp automation for your business?

**[Book a free demo](https://wa.me/918511083277?text=Hi%20WixFox!%20I%20saw%20the%20Hunner%20Bakery%20billing%20demo%20and%20want%20a%20similar%20system%20for%20my%20business.)** · [www.wixfox.com](https://www.wixfox.com/) · +91 85110 83277 · teamwixfox@gmail.com

## Run locally

```bash
npm install
npm run dev
```

Create a production build with `npm run build` and preview it with `npm run preview`.

The app is built with React 18, Vite and lucide-react. There is no router; navigation is state-driven so the demo runs anywhere static files are served.

## Keyboard shortcuts

| Keys | Action |
| --- | --- |
| `F2` | Start a new sale |
| `F3` | Open invoices |
| `F4` | Open products |
| `Ctrl/Cmd + K` | Search invoices, customers and products |
| `Enter` | Open the first search result |
| `Esc` | Close a dialog or search |

## Project structure

```text
src/
  App.jsx                  workspace state, CRUD, checkout, modals
  components/              layout, shared UI and dialogs
  data/seed.js             deterministic sample products, customers and invoices
  hooks/                   localStorage persistence and click-outside helper
  lib/utils.js             money, dates, CSV export and helpers
  lib/brand.js             WixFox contact details and tracked CTA links
  pages/                   dashboard, sale, invoices, products, customers, reports, settings
  index.css                design system, responsive and print styles
database/
  schema.sql               PostgreSQL foundation for the backend build
```

Demo data is generated deterministically (20 products, 8 customers and ~90 invoices over the last 42 days), so the dashboard and reports look lived-in on first load. Use **Settings → Demo data → Reset demo data** to restore the original sample workspace.

## Deployment

The build is a static bundle in `dist/`. Deploy it to Vercel, Netlify, Cloudflare Pages or GitHub Pages. When hosting on GitHub Pages under the repository path, the Vite base is switched automatically in CI via the `GITHUB_ACTIONS` environment variable.

## Notes

- Currency is INR and amounts are rounded for demo readability.
- The demo is not a production billing, tax-compliance or data-backup system.
- Invoice numbers continue from the seeded data and are kept unique across sales.
