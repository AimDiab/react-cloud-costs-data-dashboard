# Cloud Costs Dashboard

A dashboard for exploring cloud spend by account, service, and region. Built with Next.js 16 (App Router), React 19, Tailwind v4, and Recharts.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The home page (`/`) lists every account with its cost/budget totals; clicking an account opens its detail page (`/accounts/[accountId]`) with a monthly trend chart, a cost-by-service breakdown, and a sortable line-item table.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server (Turbopack) |
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run the Jest/React Testing Library suite |

## Data

Cost line items live in [`data/costs.json`](data/costs.json) — one row per `(date, account, service, region)`. The API route at `src/app/api/costs/route.ts` reads this file from disk on every request and runs it through the normalization layer in `src/lib/normalize.ts` before returning it to the client, since the source data has real-world quality issues that need to be resolved consistently rather than handled ad hoc in the UI:

- **Duplicate rows** (byte-for-byte re-ingestions, including one with a typo'd account name) are deduped. Rows that merely *share* a date/account/service/region but differ in cost or owner (e.g. a credit adjustment) are kept — they're distinct line items, not duplicates.
- **Account name typos** are canonicalized per `account_id` using the majority spelling.
- **Null cost** is excluded from totals/charts (and shown as `$0` in the table) rather than treated as a real zero-cost charge.
- **Negative cost** is treated as a legitimate credit/refund and included in totals.
- **Null owner** displays as "Unknown".
- Both `YYYY-MM-DD` and `MM/DD/YYYY` date formats are normalized to ISO.

`data/summary.json` is a reference rollup (not read by the app — the dashboard derives its own account/monthly/service aggregates from the normalized line items, so there's a single source of truth). `data/empty.json` is exercised by the normalization unit tests to confirm an empty dataset renders a zeroed response instead of failing.

## Project structure

```
src/
  app/
    page.tsx                    # account list (home page)
    accounts/[accountId]/page.tsx  # account detail page
    api/costs/route.ts          # reads + normalizes data/costs.json
  components/                   # small, single-purpose UI pieces
  lib/
    types.ts                    # raw + normalized data shapes
    normalize.ts                # pure normalization/aggregation functions
    hooks/useCostsData.ts       # client fetch hook (loading/error/success)
```

Components are split by responsibility: `AccountListClient`/`AccountDetailClient` own data fetching, presentational pieces (`KpiCard`, `AccountCard`, `CostTrendChart`, `ServiceBreakdownChart`, `CostTable`, `TotalsSummary`, `LoadingState`/`ErrorState`/`EmptyState`) just render props. The account list can be sorted by name, ID, or owner via `AccountSortControls`; the line-item table is independently sortable by column and highlights rows where cost exceeds budget.

## Testing

Tests are colocated with the code they cover (`*.test.ts(x)`) and run with Jest + React Testing Library via `npm test`. `src/lib/normalize.test.ts` covers the normalization/aggregation logic against handcrafted fixtures (not the real data files); component tests cover rendering and interaction (sorting, empty states, budget highlighting).
