"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TooltipContentProps } from "recharts/types/component/Tooltip";
import type { Props as LegendContentProps } from "recharts/types/component/DefaultLegendContent";
import type { MonthlyTrendPoint } from "@/lib/types";

const COST_COLOR = "var(--full-spectrum-blue)";
const BUDGET_COLOR = "var(--digital-blue)";
const AXIS_COLOR = "var(--prussian-blue)";
const GRID_COLOR = "var(--silver)";
const SURFACE_COLOR = "var(--parchment)";
const BUDGET_DASH = "4 3";

// Matches each series' own strokeDasharray, so the legend/tooltip swatch
// looks like the line it represents instead of a generic solid bar.
const DASH_BY_KEY: Record<string, string | undefined> = {
  cost: undefined,
  budget: BUDGET_DASH,
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const monthLabel = (month: string) =>
  new Date(`${month}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
  });

function LineSwatch({ color, dataKey }: { color?: string; dataKey?: unknown }) {
  return (
    <svg width="16" height="8" viewBox="0 0 16 8" className="shrink-0">
      <line
        x1="0"
        y1="4"
        x2="16"
        y2="4"
        stroke={color}
        strokeWidth={2}
        strokeDasharray={DASH_BY_KEY[String(dataKey)]}
      />
    </svg>
  );
}

function TrendTooltip({
  active,
  payload,
  label,
}: TooltipContentProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-silver/60 bg-white px-3 py-2 shadow-md">
      <p className="text-xs text-prussian-blue/60">{monthLabel(String(label))}</p>
      <ul className="mt-1 space-y-1">
        {payload.map((entry) => (
          <li key={String(entry.dataKey)} className="flex items-center gap-2 text-sm">
            <LineSwatch color={entry.color} dataKey={entry.dataKey} />
            <span className="font-semibold text-prussian-blue">
              {currency.format(Number(entry.value))}
            </span>
            <span className="text-prussian-blue/60">{entry.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TrendLegend({ payload }: LegendContentProps) {
  if (!payload?.length) return null;
  return (
    <ul className="mt-2 flex justify-center gap-4">
      {payload.map((entry) => (
        <li key={String(entry.dataKey)} className="flex items-center gap-1.5 text-xs">
          <LineSwatch color={entry.color} dataKey={entry.dataKey} />
          <span className="text-prussian-blue/70">{entry.value}</span>
        </li>
      ))}
    </ul>
  );
}

export function CostTrendChart({ data }: { data: MonthlyTrendPoint[] }) {
  return (
    <div className="h-72 w-full rounded-lg border border-silver/60 bg-white p-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={GRID_COLOR} strokeOpacity={0.4} vertical={false} />
          <XAxis
            dataKey="month"
            tickFormatter={monthLabel}
            tick={{ fontSize: 12, fill: AXIS_COLOR }}
            axisLine={{ stroke: GRID_COLOR }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(value) => currency.format(Number(value))}
            tick={{ fontSize: 12, fill: AXIS_COLOR }}
            axisLine={false}
            tickLine={false}
            width={72}
          />
          <Tooltip content={(props) => <TrendTooltip {...props} />} />
          <Legend content={<TrendLegend />} />
          <Line
            type="monotone"
            dataKey="cost"
            name="Cost"
            stroke={COST_COLOR}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, stroke: SURFACE_COLOR, strokeWidth: 2 }}
          />
          <Line
            type="monotone"
            dataKey="budget"
            name="Budget"
            stroke={BUDGET_COLOR}
            strokeWidth={2}
            strokeDasharray={BUDGET_DASH}
            dot={false}
            activeDot={{ r: 4, stroke: SURFACE_COLOR, strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
