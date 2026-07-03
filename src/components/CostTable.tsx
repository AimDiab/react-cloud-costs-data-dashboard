"use client";

import { useMemo, useState } from "react";
import type { CostRecord } from "@/lib/types";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

type SortKey = "date" | "service" | "region" | "owner" | "cost" | "budget";
type SortDirection = "asc" | "desc";

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "date", label: "Date" },
  { key: "service", label: "Service" },
  { key: "region", label: "Region" },
  { key: "owner", label: "Owner" },
  { key: "cost", label: "Cost" },
  { key: "budget", label: "Budget" },
];

export function CostTable({ records }: { records: CostRecord[] }) {
  const [sort, setSort] = useState<{ key: SortKey; direction: SortDirection }>({
    key: "date",
    direction: "asc",
  });

  const sorted = useMemo(() => {
    const withIndex = records.map((record, index) => ({ record, index }));
    withIndex.sort((a, b) => {
      const { key, direction } = sort;
      const aValue = a.record[key];
      const bValue = b.record[key];
      const aComparable = aValue ?? -Infinity;
      const bComparable = bValue ?? -Infinity;

      let comparison = 0;
      if (aComparable < bComparable) comparison = -1;
      else if (aComparable > bComparable) comparison = 1;
      else comparison = a.index - b.index;

      return direction === "asc" ? comparison : -comparison;
    });
    return withIndex.map(({ record }) => record);
  }, [records, sort]);

  function toggleSort(key: SortKey) {
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
        : { key, direction: "asc" }
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-silver/60 bg-white">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-silver/60 bg-parchment/60">
            {COLUMNS.map((column) => (
              <th key={column.key} scope="col" className="text-left">
                <button
                  type="button"
                  onClick={() => toggleSort(column.key)}
                  className="flex w-full items-center gap-1 px-4 py-2 font-medium text-prussian-blue hover:text-full-spectrum-blue"
                >
                  {column.label}
                  {sort.key === column.key && (
                    <span aria-hidden="true">
                      {sort.direction === "asc" ? "↑" : "↓"}
                    </span>
                  )}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((record, index) => {
            const overBudget =
              !record.costIsExcluded && (record.cost ?? 0) > record.budget;
            return (
              <tr
                key={`${record.date}-${record.service}-${record.region}-${index}`}
                className={`border-b border-silver/30 last:border-0 ${
                  overBudget ? "bg-yellow-100" : ""
                }`}
              >
                <td className="px-4 py-2 tabular-nums text-prussian-blue/80">
                  {record.date}
                </td>
                <td className="px-4 py-2 text-prussian-blue/80">{record.service}</td>
                <td className="px-4 py-2 text-prussian-blue/80">{record.region}</td>
                <td className="px-4 py-2 text-prussian-blue/80">{record.owner}</td>
                <td className="px-4 py-2 tabular-nums">
                  <span
                    className={
                      (record.cost ?? 0) < 0 ? "text-red-700" : "text-prussian-blue"
                    }
                  >
                    {currency.format(record.cost ?? 0)}
                  </span>
                </td>
                <td className="px-4 py-2 tabular-nums text-prussian-blue/80">
                  {currency.format(record.budget)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {sorted.length === 0 && (
        <p className="px-4 py-8 text-center text-sm text-prussian-blue/50">
          No line items to show.
        </p>
      )}
    </div>
  );
}
