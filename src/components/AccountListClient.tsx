"use client";

import { useCostsData } from "@/lib/hooks/useCostsData";
import { AccountList } from "./AccountList";
import { ErrorState } from "./ErrorState";
import { LoadingState } from "./LoadingState";
import { TotalsSummary } from "./TotalsSummary";

export function AccountListClient() {
  const state = useCostsData();

  if (state.status === "loading") {
    return <LoadingState label="Loading accounts…" />;
  }

  if (state.status === "error") {
    return <ErrorState message={state.error} />;
  }

  return (
    <div className="space-y-6">
      <TotalsSummary totals={state.data.totals} />
      <AccountList accounts={state.data.accounts} />
    </div>
  );
}
