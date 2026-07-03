import Link from "next/link";
import type { AccountSummary } from "@/lib/types";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function AccountCard({ account }: { account: AccountSummary }) {
  const overBudget = account.utilizationPct > 100;

  return (
    <Link
      href={`/accounts/${account.accountId}`}
      className="block rounded-xl border border-silver/60 bg-white px-5 py-4 shadow-sm transition-all hover:border-full-spectrum-blue hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-semibold text-prussian-blue">{account.accountName}</p>
          <p className="text-xs text-prussian-blue/60">{account.owner}</p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
            overBudget ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {account.utilizationPct.toFixed(1)}%
        </span>
      </div>
      <div className="mt-3 flex items-center gap-4 text-sm">
        <span className="text-prussian-blue">
          {currency.format(account.totalCost)}
        </span>
        <span className="text-prussian-blue/50">
          of {currency.format(account.totalBudget)} budget
        </span>
      </div>
    </Link>
  );
}
