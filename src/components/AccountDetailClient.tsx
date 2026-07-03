"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useCostsData } from "@/lib/hooks/useCostsData";
import { computeMonthlyTrend, computeServiceBreakdown } from "@/lib/normalize";
import { CostTable } from "./CostTable";
import { CostTrendChart } from "./CostTrendChart";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";
import { KpiCard } from "./KpiCard";
import { LoadingState } from "./LoadingState";
import { ServiceBreakdownChart } from "./ServiceBreakdownChart";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function AccountDetailClient({ accountId }: { accountId: string }) {
  const state = useCostsData();

  const derived = useMemo(() => {
    if (state.status !== "success") return null;
    const account = state.data.accounts.find((a) => a.accountId === accountId);
    if (!account) return { account: null };

    const records = state.data.records.filter((r) => r.accountId === accountId);
    return {
      account,
      records,
      trend: computeMonthlyTrend(state.data.records, accountId),
      breakdown: computeServiceBreakdown(state.data.records, accountId),
    };
  }, [state, accountId]);

  if (state.status === "loading") {
    return <LoadingState label="Loading account…" />;
  }

  if (state.status === "error") {
    return <ErrorState message={state.error} />;
  }

  if (!derived?.account) {
    return (
      <div className="space-y-4">
        <EmptyState
          title="Account not found"
          description="This account doesn't exist."
        />
        <Link href="/" className="text-sm text-full-spectrum-blue hover:underline">
          ← Back to accounts
        </Link>
      </div>
    );
  }

  const { account, records, trend, breakdown } = derived;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/" className="text-sm text-full-spectrum-blue hover:underline">
          ← Back to accounts
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-prussian-blue">
          {account.accountName}
        </h1>
        <p className="text-sm text-prussian-blue/60">
          {account.owner} · {account.accountId}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <KpiCard label="Total cost" value={currency.format(account.totalCost)} />
        <KpiCard label="Total budget" value={currency.format(account.totalBudget)} />
        <KpiCard
          label="Variance"
          value={currency.format(account.variance)}
          tone={account.variance > 0 ? "negative" : "positive"}
        />
        <KpiCard
          label="Utilization"
          value={`${account.utilizationPct.toFixed(1)}%`}
          tone={account.utilizationPct > 100 ? "negative" : "default"}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <h2 className="mb-2 text-sm font-medium text-prussian-blue/70">
            Monthly cost vs. budget
          </h2>
          <CostTrendChart data={trend ?? []} />
        </div>
        <div>
          <h2 className="mb-2 text-sm font-medium text-prussian-blue/70">
            Cost by service
          </h2>
          <ServiceBreakdownChart data={breakdown ?? []} />
        </div>
      </div>

      <div>
        <h2 className="mb-2 text-sm font-medium text-prussian-blue/70">Line items</h2>
        <CostTable records={records ?? []} />
      </div>
    </div>
  );
}
