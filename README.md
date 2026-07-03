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

Cost line items live in [`data/costs.json`](data/costs.json). The app cleans up known data-quality issues (duplicates, typo'd names, missing values, mixed date formats) before computing totals and charts — see `src/lib/normalize.ts` for details.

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

## Testing

Run `npm test` for the Jest + React Testing Library suite. Tests are colocated with the code they cover (`*.test.ts(x)`).
