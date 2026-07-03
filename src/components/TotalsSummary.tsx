import type { NormalizedCostsResponse } from "@/lib/types";
import { KpiCard } from "./KpiCard";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function TotalsSummary({
  totals,
}: {
  totals: NormalizedCostsResponse["totals"];
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <KpiCard label="Total cost" value={currency.format(totals.totalCost)} />
      <KpiCard label="Total budget" value={currency.format(totals.totalBudget)} />
      <KpiCard
        label="Total variance"
        value={currency.format(totals.totalVariance)}
        tone={totals.totalVariance > 0 ? "negative" : "positive"}
      />
      <KpiCard label="Accounts" value={String(totals.accountCount)} />
    </div>
  );
}
