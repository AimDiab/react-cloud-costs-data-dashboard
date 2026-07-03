@AGENTS.md

# Cloud Costs Dashboard — working notes

## Data quirks (`data/costs.json`) — read before touching `src/lib/normalize.ts`

The source data has *intentional* quality issues. Don't "fix" these by changing the
policy without re-reading this section first — some are subtler than they look:

- **Not all same-key rows are duplicates.** Two rows can share
  `(date, account_id, service, region)` but be genuinely distinct line items — e.g.
  a same-month credit adjustment, or a charge with a different owner. Only
  byte-for-byte identical rows (every field, including cost/owner/budget) are
  duplicates. `dedupeRecords()` keys on the *full row*, not the partial business
  key — don't "simplify" this back to a partial key, it will silently eat real data.
- **Null `cost`** → excluded from all totals/aggregates (`costIsExcluded: true`), but
  displayed as `$0` in the table (not "no data" — this was a deliberate later change).
- **Negative `cost`** → kept and *included* in totals as a legitimate credit/refund.
- **Null `owner`** → displayed as `"Unknown"`.
- **Account name typos** (e.g. "Platfrom Engineering") → canonicalized per
  `account_id` using the majority spelling, not a hardcoded typo map.
- Dates come in both `YYYY-MM-DD` and `MM/DD/YYYY`; both normalize to ISO.

All of this lives in `src/lib/normalize.ts` as pure, framework-free functions —
keep it that way so `normalize.test.ts` can test it without React/fs/Next.

## Architecture

- `src/app/api/costs/route.ts` reads `data/costs.json` via `fs/promises` (not a
  static `import`) and returns the normalized payload. It always reads that one
  file — there is **no runtime data-source switching** (a `?source=` query param
  was tried and deliberately removed: letting a client pick which server file to
  read is unnecessary attack surface with no real product value). The
  `data/empty.json` fixture is exercised only via unit tests
  (`buildNormalizedResponse([])`), not through the running app.
- `src/lib/hooks/useCostsData.ts` fetches that route once on mount. Do **not**
  call `setState` synchronously in the effect body — ESLint's
  `react-hooks/set-state-in-effect` rule forbids it; derive "loading" from state
  shape instead (see how the hook is written).
- Data fetching is isolated to `AccountListClient`/`AccountDetailClient`
  (`'use client'`). Everything else under `src/components/` is presentational
  (props in, JSX out) — keep new components that way unless they need their own
  local UI state (sorting, etc. — see `AccountList.tsx`, `CostTable.tsx`).
- Next.js 16: `params` and `searchParams` in pages are `Promise`s with no sync
  fallback — always `await` them.

## Styling / charts

- Brand colors are CSS custom properties in `src/app/globals.css`
  (`--full-spectrum-blue`, `--digital-blue`, `--prussian-blue`, `--silver`,
  `--parchment`). Reference them as `var(--token-name)` in Recharts
  `stroke`/`fill` props (SVG presentation attributes accept `var()` in modern
  browsers) — don't hardcode hex values in chart components.
- Only `--full-spectrum-blue` + `--digital-blue` pass the `dataviz` skill's
  categorical-palette validator as a 2-series pair (run
  `scripts/validate_palette.js` before adding more chart series/colors). The
  other tokens are UI chrome, not chart series.
- Recharts' default `Legend`/`Tooltip` swatches are a solid color block — they
  don't reflect a line's `strokeDasharray`. If a series is dashed (see the
  Budget line in `CostTrendChart.tsx`), use a custom legend/tooltip content
  renderer (see `LineSwatch` in that file) so the swatch matches the line.
- Recharts type imports are inconsistent with what you'd guess: use
  `TooltipContentProps` from `recharts/types/component/Tooltip` (not the
  exported `TooltipProps`) for a custom `<Tooltip content>` renderer, and
  `Props` (aliased) from `recharts/types/component/DefaultLegendContent` for a
  custom `<Legend content>` renderer.

## Testing

- Tests are colocated (`Component.test.tsx`, `normalize.test.ts`), run via
  `npm test` (Jest + RTL, `next/jest`).
- **Never import the real `data/*.json` files in tests** — use small handwritten
  fixtures with made-up names, even in `normalize.test.ts`. This was an explicit
  ask (avoid depending on/exposing real-looking data in test fixtures).

## Verification checklist after changes

`npx tsc --noEmit && npx eslint . && npx jest` — all three should be clean before
calling a change done.
