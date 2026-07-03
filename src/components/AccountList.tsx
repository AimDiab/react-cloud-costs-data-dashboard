"use client";

import { useMemo, useState } from "react";
import type { AccountSummary } from "@/lib/types";
import { AccountCard } from "./AccountCard";
import type { AccountSortField, SortDirection } from "./AccountSortControls";
import { AccountSortControls } from "./AccountSortControls";
import { EmptyState } from "./EmptyState";

export function AccountList({ accounts }: { accounts: AccountSummary[] }) {
  const [sortField, setSortField] = useState<AccountSortField>("accountName");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const sortedAccounts = useMemo(() => {
    const sorted = [...accounts].sort((a, b) =>
      a[sortField].localeCompare(b[sortField])
    );
    return sortDirection === "asc" ? sorted : sorted.reverse();
  }, [accounts, sortField, sortDirection]);

  if (accounts.length === 0) {
    return (
      <EmptyState
        title="No accounts found"
        description="Check back once cost data has been ingested."
      />
    );
  }

  return (
    <div className="space-y-3">
      <AccountSortControls
        sortField={sortField}
        sortDirection={sortDirection}
        onSortFieldChange={setSortField}
        onSortDirectionChange={setSortDirection}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sortedAccounts.map((account) => (
          <AccountCard key={account.accountId} account={account} />
        ))}
      </div>
    </div>
  );
}
