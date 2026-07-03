"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TooltipContentProps } from "recharts/types/component/Tooltip";
import type { ServiceBreakdown } from "@/lib/types";

const BAR_COLOR = "var(--full-spectrum-blue)";
const AXIS_COLOR = "var(--prussian-blue)";
const GRID_COLOR = "var(--silver)";
const SURFACE_COLOR = "var(--parchment)";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function BreakdownTooltip({
  active,
  payload,
}: TooltipContentProps) {
  if (!active || !payload?.length) return null;
  const point = payload[0];
  return (
    <div className="rounded-md border border-silver/60 bg-white px-3 py-2 shadow-md">
      <p className="text-xs text-prussian-blue/60">{point.payload.service}</p>
      <p className="text-sm font-semibold text-prussian-blue">
        {currency.format(Number(point.value))}
      </p>
    </div>
  );
}

export function ServiceBreakdownChart({ data }: { data: ServiceBreakdown[] }) {
  return (
    <div className="h-72 w-full rounded-lg border border-silver/60 bg-white p-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={GRID_COLOR} strokeOpacity={0.4} vertical={false} />
          <XAxis
            dataKey="service"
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
          <Tooltip
            content={(props) => <BreakdownTooltip {...props} />}
            cursor={{ fill: SURFACE_COLOR }}
          />
          <Bar dataKey="cost" name="Cost" fill={BAR_COLOR} radius={[4, 4, 0, 0]} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
